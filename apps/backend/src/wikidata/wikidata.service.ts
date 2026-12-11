import { CITYBORN_USER_AGENT } from '@cityborn/core';
import { Injectable } from '@nestjs/common';

export interface WikidataSearchResponse {
  results: WikidataItemResponse[];
}

export interface WikidataItemResponse {
  id: string;
  label: string;
  image?: string;
  description?: string;
  short_description?: string;
  world_location_id?: string;
  osm_type?: string;
}

interface WikidataLocalizedValue {
  value?: string;
}

type WikidataClaim<Value> = {
  mainsnak?: { datavalue?: { value: Value } };
};

type WikidataEntity = {
  id: string;
  labels?: Record<string, WikidataLocalizedValue>;
  descriptions: Record<string, WikidataLocalizedValue | undefined>;
  claims?: {
    P18?: WikidataClaim<string>[];
    P19?: WikidataClaim<{ id: string }>[];
    P402?: WikidataClaim<string>[];
    P11693?: WikidataClaim<string>[];
  };
};

type WikidataEntityDataResponse = {
  entities: Record<string, WikidataEntity>;
};

type WikidataSearchEntitiesResponse = {
  search: { id: string; label: string; description?: string }[];
};

type WikimediaPage = { imageinfo?: { thumburl?: string }[] };

type WikimediaImageInfoResponse = {
  query?: { pages?: Record<string, WikimediaPage> };
};

type WikidataOsmReference = {
  world_location_id: string | undefined;
  osm_type: string;
};

function getWikidataLabel(
  labels: Record<string, WikidataLocalizedValue> | undefined,
): string {
  const preferredLabel: string | undefined =
    labels?.fr?.value ?? labels?.en?.value;
  if (preferredLabel) return preferredLabel;

  return (
    Object.values(labels ?? {}).find(({ value }) => value)?.value ?? 'Unknown'
  );
}

@Injectable()
export class WikidataService {
  private WIKIDATA_API_URL = 'https://www.wikidata.org/w/api.php';
  private WIKIDATA_URL = 'https://www.wikidata.org/wiki';
  private PORTRAIT_CARD_IMAGE_WIDTH = 500;

  async searchByName(q: string): Promise<WikidataSearchResponse> {
    const params: URLSearchParams = new URLSearchParams({
      action: 'wbsearchentities',
      format: 'json',
      language: 'fr',
      uselanguage: 'fr',
      search: q,
    });

    const response: Response = await fetch(
      `${this.WIKIDATA_API_URL}?${params}`,
      {
        headers: { 'User-Agent': CITYBORN_USER_AGENT },
      },
    );
    if (!response.ok) {
      throw new Error(`Erreur Wikidata: ${response.statusText}`);
    }

    const data: WikidataSearchEntitiesResponse = await response.json();

    const wikidata_response: WikidataSearchResponse = {
      results: data.search
        .filter((item) => item.label && item.label.trim() !== '')
        .map((item) => ({
          id: item.id,
          label: item.label,
          short_description: item.description || '',
        })),
    };

    return wikidata_response;
  }

  async findById(id: string): Promise<WikidataItemResponse> {
    const response: Response = await fetch(
      `${this.WIKIDATA_URL}/Special:EntityData/${id}.json`,
      { headers: { 'User-Agent': CITYBORN_USER_AGENT } },
    );
    if (!response.ok) {
      throw new Error(`Erreur Wikidata: ${response.statusText}`);
    }

    const data: WikidataEntityDataResponse = await response.json();
    const entity: WikidataEntity = data.entities[id];

    const rawImageName: string | undefined =
      entity.claims?.P18?.[0]?.mainsnak?.datavalue?.value;
    const imageUrl: string | undefined = rawImageName
      ? await this.resolveWikimediaImageUrl(rawImageName)
      : undefined;

    const osm: WikidataOsmReference | undefined = await this.getOSMId(
      entity.claims?.P19?.[0]?.mainsnak?.datavalue?.value.id,
    );

    const wikidataItem: WikidataItemResponse = {
      id: entity.id.toString(),
      label: getWikidataLabel(entity.labels),
      short_description:
        (entity.descriptions.fr?.value || entity.descriptions.en?.value) ??
        undefined,
      image: imageUrl,
      world_location_id: osm ? osm.world_location_id : undefined,
      osm_type: osm ? osm.osm_type : undefined,
    };

    return wikidataItem;
  }

  private async getOSMId(
    place_id: string | undefined,
  ): Promise<WikidataOsmReference | undefined> {
    if (!place_id) return undefined;

    const response: Response = await fetch(
      `https://www.wikidata.org/wiki/Special:EntityData/${place_id}.json`,
      { headers: { 'User-Agent': CITYBORN_USER_AGENT } },
    );

    if (!response.ok) {
      throw new Error(`Erreur Wikidata: ${response.statusText}`);
    }

    const data: WikidataEntityDataResponse = await response.json();
    const entity: WikidataEntity = data.entities[place_id];

    const osmIdClaim: WikidataOsmReference = entity.claims?.P402?.[0]?.mainsnak
      ?.datavalue?.value
      ? {
          world_location_id:
            entity.claims?.P402?.[0]?.mainsnak?.datavalue?.value.toString(),
          osm_type: 'relation',
        }
      : {
          world_location_id:
            entity.claims?.P11693?.[0]?.mainsnak?.datavalue?.value.toString(),
          osm_type: 'node',
        };
    return osmIdClaim ?? undefined;
  }

  private async resolveWikimediaImageUrl(
    rawImageName: string,
  ): Promise<string | undefined> {
    const params: URLSearchParams = new URLSearchParams({
      action: 'query',
      titles: `File:${rawImageName}`,
      prop: 'imageinfo',
      iiprop: 'url',
      iiurlwidth: String(this.PORTRAIT_CARD_IMAGE_WIDTH),
      format: 'json',
    });

    const response: Response = await fetch(
      `https://commons.wikimedia.org/w/api.php?${params}`,
      { headers: { 'User-Agent': CITYBORN_USER_AGENT } },
    );
    if (!response.ok) return undefined;

    const data: WikimediaImageInfoResponse = await response.json();
    const pages: Record<string, WikimediaPage> | undefined = data.query?.pages;
    const page: WikimediaPage | undefined = pages?.[Object.keys(pages)[0]];
    return page?.imageinfo?.[0]?.thumburl ?? undefined;
  }
}
