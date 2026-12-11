import {
  ErrorCode,
  GuessObjectDraft,
  type GuessObjectSearchResult,
  type WorldLocation,
  type WorldLocationSearchResult,
} from '@cityborn/api';
import { Injectable, NotFoundException } from '@nestjs/common';
import { GuessObjectService } from '../guess-object/guess-object.service';
import { GuessObjectMapper } from '../guess-object/mappers/guess-object.mapper';
import {
  type NominatimItemResponse,
  NominatimSearchResponse,
  NominatimService,
} from '../nominatim/nominatim.service';
import {
  WikidataItemResponse,
  WikidataSearchResponse,
  WikidataService,
} from '../wikidata/wikidata.service';
import { WorldLocationMapper } from '../world-location/mapper/world-location.mapper';
import { WorldLocationService } from '../world-location/world-location.service';

type NominatimOsmType = 'node' | 'way' | 'relation';

function normalizeNominatimOsmType(osmType: string): NominatimOsmType {
  if (osmType === 'node' || osmType === 'way') return osmType;
  return 'relation';
}

@Injectable()
export class SearchService {
  constructor(
    private readonly guessObjectService: GuessObjectService,
    private readonly wikidataService: WikidataService,
    private readonly worldLocationService: WorldLocationService,
    private readonly nominatimService: NominatimService,
  ) {}

  async searchGuessObjectByExternalId(
    source_id: string,
  ): Promise<GuessObjectSearchResult> {
    const [guessObjectInDB] = await this.guessObjectService.findFullBy({
      external_id: source_id,
    });
    if (guessObjectInDB) {
      return guessObjectInDB;
    }

    const wikidata_response: WikidataItemResponse =
      await this.wikidataService.findById(source_id);
    const guessObjectDraft: GuessObjectDraft =
      GuessObjectMapper.toGuessObjectDraft(wikidata_response);

    const worldLocation: WorldLocationSearchResult | null =
      wikidata_response.world_location_id && wikidata_response.osm_type
        ? await this.findWorldLocationById({
            id: wikidata_response.world_location_id,
            osm_type: wikidata_response.osm_type,
          })
        : null;

    return worldLocation
      ? { ...guessObjectDraft, world_location: worldLocation }
      : guessObjectDraft;
  }

  async searchGuessObjectByName(
    query: string,
  ): Promise<GuessObjectSearchResult[]> {
    const wikidata_response: WikidataSearchResponse =
      await this.wikidataService.searchByName(query);
    const drafts_from_wikidata: GuessObjectDraft[] =
      GuessObjectMapper.toGuessObjectsSearchResponse(wikidata_response);

    const drafts_from_db: GuessObjectDraft[] =
      await this.guessObjectService.searchDraftByName(query);

    const dbByExternalId: Map<string, GuessObjectSearchResult> = new Map(
      drafts_from_db.flatMap((draft): [string, GuessObjectSearchResult][] => {
        const externalId: string | undefined = draft.source?.external_id;
        return externalId ? [[externalId, draft]] : [];
      }),
    );

    const matchedExternalIds: Set<string> = new Set<string>();
    const merged_drafts: GuessObjectSearchResult[] = drafts_from_wikidata.map(
      (wikiDraft) => {
        const externalId: string | undefined = wikiDraft.source?.external_id;
        const dbObj: GuessObjectSearchResult | undefined = externalId
          ? dbByExternalId.get(externalId)
          : undefined;
        if (dbObj && externalId) {
          matchedExternalIds.add(externalId);
          return dbObj;
        }
        return wikiDraft;
      },
    );

    const databaseOnlyDrafts: GuessObjectDraft[] = drafts_from_db.filter(
      (draft) => {
        const externalId: string | undefined = draft.source?.external_id;
        return !externalId || !matchedExternalIds.has(externalId);
      },
    );

    return [...merged_drafts, ...databaseOnlyDrafts];
  }

  async searchWorldLocationById(
    id: string,
    osm_type: string,
  ): Promise<WorldLocationSearchResult> {
    const worldLocation: WorldLocationSearchResult | null =
      await this.findWorldLocationById({ id, osm_type });

    if (!worldLocation) {
      throw new NotFoundException({
        code: ErrorCode.WORLD_LOCATION_NOT_FOUND,
        message: 'No location found for the provided ID',
      });
    }

    return worldLocation;
  }

  async searchWorldLocationByName(
    query: string,
  ): Promise<WorldLocationSearchResult[]> {
    const nominatim_response: NominatimSearchResponse =
      await this.nominatimService.searchByName(query);
    return nominatim_response.results.map((res) =>
      WorldLocationMapper.toWorldLocationFromNominatimItem(res),
    );
  }

  private async findWorldLocationById({
    id,
    osm_type,
  }: {
    id: string;
    osm_type: string;
  }): Promise<WorldLocationSearchResult | null> {
    const nominatimOsmType: NominatimOsmType =
      normalizeNominatimOsmType(osm_type);
    const db_world_location: WorldLocation | null =
      await this.worldLocationService.findByExternalIdentifier(
        nominatimOsmType,
        id,
      );
    if (db_world_location) {
      return db_world_location;
    }

    const nominatim_response: NominatimItemResponse | null =
      await this.nominatimService.findByOsmId(id, nominatimOsmType);

    return (
      nominatim_response &&
      WorldLocationMapper.toWorldLocationFromNominatimItem(nominatim_response)
    );
  }
}
