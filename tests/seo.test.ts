import { expect, it } from 'vitest';
import { insulations, panelArea, panelMass, panelMassPerSquareMeter, panelSizeLabel, textures, thicknesses } from '../src/data/catalog';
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

it('derives panel area and estimated mass from the confirmed dimensions', () => {
  const expected = {
    'kladka-koroed': [50, 50, 6.25],
    'kladka-gladkaya': [50, 50, 6.25],
    'staraya-kladka': [50, 50, 6.25],
    filadelfiya: [50, 50, 6.25],
    'kamen-kolotyj': [50, 50, 6.25],
    'kamen-novyj': [50, 50, 6.25],
    'kamen-kremlevskij': [30, 60, 4.5],
    'vyvetrennyj-slanec': [64, 44, 7.04],
    'kamen-leon': [74, 55, 10.175],
    'dikij-kamen-bolshoj': [56, 54, 7.56],
  } as const;
  expect(panelMassPerSquareMeter).toBe(25);
  expect(textures).toHaveLength(10);
  for (const texture of textures) {
    const [width, height, mass] = expected[texture.id as keyof typeof expected];
    expect(panelSizeLabel(texture)).toBe(`${width} × ${height} см`);
    expect(panelArea(texture)).toBeCloseTo(width * height / 10000);
    expect(panelMass(texture)).toBeCloseTo(mass);
    const group = textureProductSchema(texture, texture.look);
    expect(group.width.value).toBe(width);
    expect(group.height.value).toBe(height);
    expect(group.additionalProperty[0].value).toBe(25);
    expect(group).not.toHaveProperty('image');
  }
});
