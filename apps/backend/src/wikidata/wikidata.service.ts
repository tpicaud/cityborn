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

function getWikidataLabel(
  labels: Record<string, WikidataLocalizedValue> | undefined,
): string {
  const preferredLabel = labels?.fr?.value ?? labels?.en?.value;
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

  /**
   * Wikidata search by name
   */
  async searchByName(q: string): Promise<WikidataSearchResponse> {
    const params = new URLSearchParams({
      action: 'wbsearchentities',
      format: 'json',
      language: 'fr',
      uselanguage: 'fr',
      search: q,
    });

    const response = await fetch(`${this.WIKIDATA_API_URL}?${params}`, {
      headers: { 'User-Agent': CITYBORN_USER_AGENT },
    });
    if (!response.ok) {
      throw new Error(`Erreur Wikidata: ${response.statusText}`);
    }

    const data = await response.json();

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
    const response = await fetch(
      `${this.WIKIDATA_URL}/Special:EntityData/${id}.json`,
      { headers: { 'User-Agent': CITYBORN_USER_AGENT } },
    );
    if (!response.ok) {
      throw new Error(`Erreur Wikidata: ${response.statusText}`);
    }

    const data = await response.json();
    const entity = data.entities[id];

    const rawImageName = entity.claims?.P18?.[0]?.mainsnak?.datavalue?.value;
    const imageUrl = rawImageName
      ? await this.resolveWikimediaImageUrl(rawImageName)
      : undefined;

    const osm = await this.getOSMId(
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
    place_id: string,
  ): Promise<{ world_location_id: string; osm_type: string } | undefined> {
    if (!place_id) return undefined;

    const response = await fetch(
      `https://www.wikidata.org/wiki/Special:EntityData/${place_id}.json`,
      { headers: { 'User-Agent': CITYBORN_USER_AGENT } },
    );

    if (!response.ok) {
      throw new Error(`Erreur Wikidata: ${response.statusText}`);
    }

    const data = await response.json();
    const entity = data.entities[place_id];

    const osmIdClaim = entity.claims?.P402?.[0]?.mainsnak?.datavalue?.value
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
    const params = new URLSearchParams({
      action: 'query',
      titles: `File:${rawImageName}`,
      prop: 'imageinfo',
      iiprop: 'url',
      iiurlwidth: String(this.PORTRAIT_CARD_IMAGE_WIDTH),
      format: 'json',
    });

    const response = await fetch(
      `https://commons.wikimedia.org/w/api.php?${params}`,
      { headers: { 'User-Agent': CITYBORN_USER_AGENT } },
    );
    if (!response.ok) return undefined;

    const data = await response.json();
    const pages = data.query?.pages;
    const page = pages?.[Object.keys(pages)[0]];
    return page?.imageinfo?.[0]?.thumburl ?? undefined;
  }
}
