import { expect, it } from 'vitest';
import { insulations, textures, thicknesses } from '../src/data/catalog';
import { estimate, variantSelection } from '../src/lib/calc';
import { textureProductSchema } from '../src/lib/seo';

it('matches every advertised product variant with the calculator selection and price', () => {
  for (const texture of textures) {
    const group = textureProductSchema(texture, texture.look, 'https://stefistroika.by/og.jpg');
    expect(group.hasVariant).toHaveLength(insulations.length * thicknesses.length);
    expect(new Set(group.hasVariant.map((variant) => variant.url)).size).toBe(group.hasVariant.length);
    for (const variant of group.hasVariant) {
      const { insulation, thickness } = variantSelection(new URL(variant.url).search);
      expect(insulation).toBeDefined();
      expect(thickness).toBeDefined();
      const result = estimate({ area: 1, insulation: insulation!, thickness: thickness! });
      expect(result.perMeter).toBe(variant.offers.price);
      expect(variant.offers.priceSpecification.referenceQuantity.unitCode).toBe('MTK');
    }
  }
});

it('ignores unknown variant parameters without changing the existing choices', () => {
  expect(variantSelection('?insulation=unknown&thickness=200')).toEqual({ insulation: undefined, thickness: undefined });
  expect(variantSelection('?insulation=penopleks')).toEqual({ insulation: 'penopleks', thickness: undefined });
});
