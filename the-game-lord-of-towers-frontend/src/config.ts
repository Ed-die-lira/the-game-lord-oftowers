// src/config.ts

// !!! IMPORTANTE: COLOQUE SEU PACKAGE ID MAIS RECENTE DA TESTNET AQUI !!!
export const PACKAGE_ID = '0xe02674d64ddefe8d3a359f192f57d886bcce2526e53f8411826575a93f715c83';

export const ARMY_COUNTER_ID = '0x8703ad3925eecd5ec49f627a5a71b867b7afa5fd89cede3ab1e608c7d0f63e01';

// Construímos os tipos completos dos nossos objetos Move.
// Isso torna as buscas na blockchain muito mais precisas.
export const ARMY_TYPE = `${PACKAGE_ID}::the_game_lord_of_towers::Army`;
export const TOWER_TYPE = `${PACKAGE_ID}::the_game_lord_of_towers::Tower`;
export const HERO_TYPE = `${PACKAGE_ID}::the_game_lord_of_towers::Hero`;

// Adicione outros tipos conforme necessário (ex: Equipment, GameState)