import { insulations, panelMassPerSquareMeter, thicknesses, type InsulationId, type Texture, type Thickness } from '../data/catalog';
import { site } from '../data/site';

export function collectionSchema(path: string, name: string, entries: { name: string; href: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': site.url + path + '#page',
    url: site.url + path,
    name,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: entries.map((entry, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: entry.name,
        url: new URL(entry.href, site.url).href,
      })),
    },
  };
}

export function variantPath(textureId: string, insulation: InsulationId, thickness: Thickness) {
  return `/faktury/${textureId}/?insulation=${insulation}&thickness=${thickness}`;
}

/** Серые панели под покраску, цена материала за 1 м². */
export function textureProductSchema(texture: Texture, description: string, image?: string) {
  const url = `${site.url}/faktury/${texture.id}/`;
  const name = `Фасадная термопанель «${texture.name}»`;
  const groupId = `panel-${texture.id}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'ProductGroup',
    '@id': url + '#product',
    productGroupID: groupId,
    url, name, description,
    ...(image && { image }),
    width: { '@type': 'QuantitativeValue', value: texture.panelSize[0], unitCode: 'CMT' },
    height: { '@type': 'QuantitativeValue', value: texture.panelSize[1], unitCode: 'CMT' },
    additionalProperty: [
      { '@type': 'PropertyValue', name: 'Масса 1 м²', value: panelMassPerSquareMeter, unitText: 'кг/м²' },
      { '@type': 'PropertyValue', name: 'Срок изготовления', value: site.productionLeadTime },
    ],
    brand: { '@type': 'Brand', name: site.name },
    variesBy: ['https://schema.org/material', 'https://schema.org/size'],
    hasVariant: insulations.flatMap((insulation) => thicknesses.map((thickness) => {
      const variantUrl = site.url + variantPath(texture.id, insulation.id, thickness);
      const price = insulation.prices[thickness];
      return {
        '@type': 'Product',
        '@id': variantUrl + '#product',
        sku: `${groupId}-${insulation.id}-${thickness}`,
        name: `${name}, ${insulation.name.toLowerCase()} ${thickness} мм, серая`,
        ...(image && { image }),
        material: insulation.name, size: `${thickness} мм (утеплитель)`,
        color: 'Серый',
        url: variantUrl,
        isVariantOf: { '@id': url + '#product' },
        offers: {
          '@type': 'Offer',
          url: variantUrl,
          priceCurrency: 'BYN',
          price,
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price, priceCurrency: 'BYN',
            referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitCode: 'MTK' },
          },
          seller: { '@id': site.url + '/#business' },
        },
      };
    })),
  };
}
