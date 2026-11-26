import { MoviePackage10 } from '../types';

/**
 * 100 Pacotes de 10 Filmes Completos + Robôs IA
 * Fechando os 1000 Filmes Completos do Catálogo.
 * Valores entre R$ 60,00 e R$ 100,00 com preços promocionais relâmpago.
 */

const ROBOT_COMBOS = [
  {
    type: 'trading' as const,
    name: 'Robô Trader IA Pro (5 Velas M1 & IQ Option/Forex)',
    tag: 'Trading & Cripto',
    bonusText: 'Inclui inteligência de análise dos 5 últimos candles (M1) para opções binárias e câmbio forex.',
  },
  {
    type: 'loteria' as const,
    name: 'Robô Loteria Caixa IA (10 Concursos & Fibonacci)',
    tag: 'Lotofácil da Caixa',
    bonusText: 'Inclui algoritmo matemático oficial com análise de 10 concursos anteriores e filtros de dezenas.',
  },
  {
    type: 'trafego' as const,
    name: 'Robô Disparador de Tráfego Turbo (10.000 / 30 min)',
    tag: 'Divulgação em Massa',
    bonusText: 'Inclui disparador automático para links em WhatsApp, Instagram, Telegram e redes com copys de IA.',
  },
  {
    type: 'master' as const,
    name: 'Super Combo Todos os 3 Robôs (Trader + Loteria + Tráfego)',
    tag: 'Tudo Liberado',
    bonusText: 'Acesso total aos 3 robôs de inteligência artificial + os 10 filmes completos deste pacote.',
  },
];

const PROMOTIONAL_PRICES = [
  { promo: 60.00, original: 120.00, discount: 50 },
  { promo: 69.90, original: 139.90, discount: 50 },
  { promo: 75.00, original: 150.00, discount: 50 },
  { promo: 79.90, original: 159.90, discount: 50 },
  { promo: 85.00, original: 170.00, discount: 50 },
  { promo: 89.90, original: 179.90, discount: 50 },
  { promo: 95.00, original: 190.00, discount: 50 },
  { promo: 99.90, original: 199.90, discount: 50 },
  { promo: 60.00, original: 125.00, discount: 52 },
  { promo: 65.00, original: 130.00, discount: 50 },
];

export function generate100MoviePackages(): MoviePackage10[] {
  const packages: MoviePackage10[] = [];

  for (let pkgNum = 1; pkgNum <= 100; pkgNum++) {
    const robot = ROBOT_COMBOS[(pkgNum - 1) % ROBOT_COMBOS.length];
    const priceConfig = PROMOTIONAL_PRICES[(pkgNum - 1) % PROMOTIONAL_PRICES.length];

    const startMovieIdx = (pkgNum - 1) * 10 + 1;
    const endMovieIdx = pkgNum * 10;
    const movieIds: string[] = [];
    for (let m = startMovieIdx; m <= endMovieIdx; m++) {
      movieIds.push(`movie_${m}`);
    }

    const badge =
      priceConfig.promo === 60.00
        ? '🔥 OPORTUNIDADE R$ 60,00'
        : robot.type === 'master'
        ? '💎 SUPER COMBO MASTER'
        : robot.type === 'trading'
        ? '📈 COMBO TRADER PRO'
        : robot.type === 'loteria'
        ? '🍀 COMBO LOTOFÁCIL'
        : '🚀 TRÁFEGO 10K';

    packages.push({
      id: `pkg_10m_${pkgNum}`,
      packageNumber: pkgNum,
      title: `Pacote #${pkgNum}: 10 Filmes Completos + ${robot.name}`,
      robotComboName: robot.name,
      robotType: robot.type,
      price: priceConfig.promo,
      originalPrice: priceConfig.original,
      discountPercentage: priceConfig.discount,
      isFlashOffer: true,
      packagePassword: `VIP-PKG${pkgNum}-PORTAL`,
      movieCount: 10,
      movieIds: movieIds,
      description: `Desbloqueie os 10 Filmes Completos (#${startMovieIdx} a #${endMovieIdx}) sem cortes com áudio dublado e legendas em português + acesso liberado ao ${robot.name}. ${robot.bonusText}`,
      badge: badge,
    });
  }

  return packages;
}

export const initialMoviePackages10: MoviePackage10[] = generate100MoviePackages();
