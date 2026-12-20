import { formatRublesFromKopecks } from './currency.util';

const NBSP = '\u00A0';

describe('formatRublesFromKopecks', () => {
  it('formats kopecks as rubles in the Russian locale without float drift', () => {
    expect(formatRublesFromKopecks(13_178_600, 'ru')).toBe(`131${NBSP}786,00${NBSP}₽`);
    expect(formatRublesFromKopecks(13_758_600, 'ru')).toBe(`137${NBSP}586,00${NBSP}₽`);
    expect(formatRublesFromKopecks(1_005, 'ru')).toBe(`10,05${NBSP}₽`);
    expect(formatRublesFromKopecks(2_038, 'ru')).toBe(`20,38${NBSP}₽`);
  });

  it('formats the same kopecks according to the English locale layout', () => {
    expect(formatRublesFromKopecks(13_178_600, 'en')).toBe(`RUB${NBSP}131,786.00`);
    expect(formatRublesFromKopecks(145_000, 'en')).toBe(`RUB${NBSP}1,450.00`);
  });

  it('returns an em dash for missing prices instead of zero', () => {
    expect(formatRublesFromKopecks(null, 'ru')).toBe('—');
    expect(formatRublesFromKopecks(null, 'en')).toBe('—');
  });

  it('formats zero and negative amounts safely', () => {
    expect(formatRublesFromKopecks(0, 'ru')).toBe(`0,00${NBSP}₽`);
    expect(formatRublesFromKopecks(-123, 'en')).toBe(`RUB${NBSP}-1.23`);
  });
});
