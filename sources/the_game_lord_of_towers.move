/// Module: the_game_lord_of_towers

#[allow(lint(public_entry))]
module the_game_lord_of_towers::the_game_lord_of_towers;

use std::vector;
use sui::event;
use sui::object::{Self, UID};
use sui::transfer;
use sui::tx_context::{Self, TxContext};
use the_game_lord_of_towers::counter::{Self, Counter};

public struct Race has copy, drop, store {
    kind: u8, // 0 = Humano, 1 = Elfo, 2 = Anão, 3 = Orc
}

// --- O NOVO OBJETO CONTADOR ---
public struct ArmyCounter has key, store {
    id: UID,
    total_armies_created: u64,
}

// Criação do Exercito
public struct Army has key, store {
    id: UID,
    name: vector<u8>,
    owner: address,
    race: Race,
    army_number: u64,
    hero_id: ID,
    tower_id: ID,
    equipment_ids: vector<ID>,
}

public struct Tower has key, store {
    id: UID,
    race: Race,
    tower_type: u8,
    rarity: u8,
    damage: u64,
    penetration: u64,
    accuracy: u64,
    position_x: u64, // Posição no mapa (x)
    position_y: u64, // Posição no mapa (y)
}

public struct Hero has key, store {
    id: UID,
    race: Race,
    hero_type: u8,
    health: u64,
    attack: u64,
    speed: u64,
    position_x: u64, // Posição no mapa (x)
    position_y: u64, // Posição no mapa (y)
}

public struct Equipment has key, store {
    id: UID,
    equipment_type: u8, // 0 = Arma, 1 = Armadura, 2 = Amuleto
    bonus_damage: u64,
    bonus_health: u64,
    bonus_speed: u64,
}

public struct Enemy has copy, drop {
    enemy_kind: u8, // 0 = Golem, 1 = Troll, 2 = Dragão
    health: u64,
    speed: u64,
    wave: u64,
    position_x: u64, // Posição no mapa (x)
    position_y: u64, // Posição no mapa (y)
}

public struct GameState has key, store {
    id: UID,
    player: address,
    wave_count: u64,
    counter_id: ID,
    tower_id: ID,
    hero_id: ID,
    equipment_ids: vector<ID>,
}

public struct GameEvent has copy, drop {
    message: vector<u8>,
    player: address,
    wave_count: u64,
}

public fun get_tower_race_kind(tower: &Tower): u8 { tower.race.kind }

public fun get_tower_type(tower: &Tower): u8 { tower.tower_type }

public fun get_tower_rarity(tower: &Tower): u8 { tower.rarity }

public fun get_tower_damage(tower: &Tower): u64 { tower.damage }

public fun get_tower_penetration(tower: &Tower): u64 { tower.penetration }

public fun get_tower_accuracy(tower: &Tower): u64 { tower.accuracy }

public fun get_tower_position(tower: &Tower): (u64, u64) {
    (tower.position_x, tower.position_y)
}

public fun get_hero_race_kind(hero: &Hero): u8 { hero.race.kind }

public fun get_hero_type(hero: &Hero): u8 { hero.hero_type }

public fun get_hero_health(hero: &Hero): u64 { hero.health }

public fun get_hero_attack(hero: &Hero): u64 { hero.attack }

public fun get_hero_speed(hero: &Hero): u64 { hero.speed }

public fun get_hero_position(hero: &Hero): (u64, u64) { (hero.position_x, hero.position_y) }

public fun get_enemy_kind(enemy: &Enemy): u8 { enemy.enemy_kind }

public fun get_enemy_health(enemy: &Enemy): u64 { enemy.health }

public fun get_enemy_speed(enemy: &Enemy): u64 { enemy.speed }

public fun get_enemy_wave(enemy: &Enemy): u64 { enemy.wave }

public fun get_enemy_position(enemy: &Enemy): (u64, u64) {
    (enemy.position_x, enemy.position_y)
}

public fun get_equipment_type(equipment: &Equipment): u8 { equipment.equipment_type }

public fun get_equipment_bonus_damage(equipment: &Equipment): u64 { equipment.bonus_damage }

public fun get_equipment_bonus_health(equipment: &Equipment): u64 { equipment.bonus_health }

public fun get_equipment_bonus_speed(equipment: &Equipment): u64 { equipment.bonus_speed }

public fun get_game_state_wave_count(game_state: &GameState): u64 { game_state.wave_count }

public fun create_tower(race_kind: u8, tower_type: u8, ctx: &mut TxContext): Tower {
    let race = Race { kind: race_kind };
    let (damage, penetration, accuracy) = get_tower_stats(race_kind, tower_type);
    Tower {
        id: object::new(ctx),
        race,
        tower_type,
        rarity: 0,
        damage,
        penetration,
        accuracy,
        position_x: 0,
        position_y: 0,
    }
}

public fun create_rare_tower(race_kind: u8, tower_type: u8, ctx: &mut TxContext): Tower {
    let race = Race { kind: race_kind };
    let (damage, penetration, accuracy) = get_tower_stats(race_kind, tower_type);
    Tower {
        id: object::new(ctx),
        race,
        tower_type,
        rarity: 1,
        damage: damage * 2,
        penetration: penetration + 10,
        accuracy: accuracy + 5,
        position_x: 0,
        position_y: 0,
    }
}

public fun create_hero(race_kind: u8, hero_type: u8, ctx: &mut TxContext): Hero {
    let race = Race { kind: race_kind };
    let (health, attack, speed) = get_hero_stats(race_kind, hero_type);
    Hero {
        id: object::new(ctx),
        race,
        hero_type,
        health,
        attack,
        speed,
        position_x: 0,
        position_y: 0,
    }
}

public fun create_equipment(equipment_type: u8, ctx: &mut TxContext): Equipment {
    let (bonus_damage, bonus_health, bonus_speed) = get_equipment_stats(equipment_type);
    Equipment {
        id: object::new(ctx),
        equipment_type,
        bonus_damage,
        bonus_health,
        bonus_speed,
    }
}

public fun spawn_wave(wave: u64): vector<Enemy> {
    let enemy_count = if (wave > 0) { wave } else { 1 };
    let mut enemies = vector::empty<Enemy>();
    let mut i = 0;
    while (i < enemy_count) {
        let enemy_kind = (i % 3 as u8); // 0 = Golem, 1 = Troll, 2 = Dragão
        let (health, speed) = get_enemy_stats(enemy_kind, wave);
        vector::push_back(
            &mut enemies,
            Enemy {
                enemy_kind,
                health,
                speed,
                wave,
                position_x: 100, // Início do mapa (ex.: canto direito)
                position_y: 50,
            },
        );
        i = i + 1;
    };
    enemies
}

// --- FUNÇÕES DE ACESSO PÚBLICAS (GETTERS) ---
// Adicionamos estas funções para que os testes (e o frontend) possam ler os dados.
public fun get_army_number(army: &Army): u64 { army.army_number }

public fun get_counter_value(counter: &ArmyCounter): u64 { counter.total_armies_created }

// --- FUNÇÃO DE INICIALIZAÇÃO ---
fun init(ctx: &mut TxContext) {
    let counter = ArmyCounter { id: object::new(ctx), total_armies_created: 0 };
    transfer::share_object(counter);
}

// --- FUNÇÃO FORM_ARMY ---
public fun form_army(
    name: vector<u8>, // CORREÇÃO: Receber uma String
    race_kind: u8,
    counter: &mut ArmyCounter,
    ctx: &mut TxContext,
) {
    let new_army_number = counter.total_armies_created;
    counter.total_armies_created = counter.total_armies_created + 1;

    // ... (lógica de aleatoriedade sem alterações) ...
    let temp_uid = object::new(ctx);
    let uid_bytes = object::uid_to_bytes(&temp_uid);
    let random_seed_byte = *vector::borrow(&uid_bytes, 20);
    object::delete(temp_uid);
    let random_tower_type = (random_seed_byte % 2) as u8;
    let random_hero_type = (random_seed_byte % 2) as u8;
    let random_equipment_type = (random_seed_byte % 3) as u8;

    let race = Race { kind: race_kind };
    let hero = create_hero(race_kind, random_hero_type, ctx);
    let tower = create_tower(race_kind, random_tower_type, ctx);
    let equipment = create_equipment(random_equipment_type, ctx);

    let army = Army {
        id: object::new(ctx),
        name, // Agora os tipos são compatíveis
        owner: tx_context::sender(ctx),
        race,
        army_number: new_army_number,
        hero_id: object::id(&hero),
        tower_id: object::id(&tower),
        equipment_ids: vector[object::id(&equipment)],
    };

    transfer::public_transfer(hero, tx_context::sender(ctx));
    transfer::public_transfer(tower, tx_context::sender(ctx));
    transfer::public_transfer(equipment, tx_context::sender(ctx));
    transfer::public_transfer(army, tx_context::sender(ctx));
}

public fun complete_wave(
    game_state: &mut GameState,
    counter: &mut Counter,
    tower: &Tower,
    hero: &Hero,
    ctx: &TxContext,
) {
    counter::increment(counter, ctx);
    game_state.wave_count = counter::get_value(counter);
    event::emit(GameEvent {
        message: b"Wave completed with hero and tower!",
        player: tx_context::sender(ctx),
        wave_count: game_state.wave_count,
    });
}

public fun update_tower_position(
    tower: &mut Tower,
    position_x: u64,
    position_y: u64,
    ctx: &TxContext,
) {
    assert!(position_x < 100 && position_y < 100, 1000); // Limites do mapa
    tower.position_x = position_x;
    tower.position_y = position_y;
}

public fun update_hero_position(
    hero: &mut Hero,
    position_x: u64,
    position_y: u64,
    ctx: &TxContext,
) {
    assert!(position_x < 100 && position_y < 100, 1000); // Limites do mapa
    hero.position_x = position_x;
    hero.position_y = position_y;
}

public fun equip_item(game_state: &mut GameState, equipment: Equipment, ctx: &TxContext) {
    vector::push_back(&mut game_state.equipment_ids, object::id(&equipment));
    transfer::public_transfer(equipment, tx_context::sender(ctx));
}

public fun transfer_tower(tower: Tower, recipient: address) {
    transfer::public_transfer(tower, recipient);
}

public fun transfer_hero(hero: Hero, recipient: address) {
    transfer::public_transfer(hero, recipient);
}

public fun transfer_equipment(equipment: Equipment, recipient: address) {
    transfer::public_transfer(equipment, recipient);
}

fun get_tower_stats(race_kind: u8, tower_type: u8): (u64, u64, u64) {
    if (race_kind == 0) {
        if (tower_type == 0) (50, 20, 80) else (80, 30, 60)
    } else if (race_kind == 1) {
        if (tower_type == 0) (40, 15, 95) else (45, 10, 90)
    } else if (race_kind == 2) {
        if (tower_type == 0) (60, 50, 70) else (50, 60, 65)
    } else {
        if (tower_type == 0) (70, 25, 60) else (90, 15, 55)
    }
}

fun get_hero_stats(race_kind: u8, hero_type: u8): (u64, u64, u64) {
    if (race_kind == 0) {
        if (hero_type == 0) (100, 50, 70) else (80, 60, 60)
    } else if (race_kind == 1) {
        if (hero_type == 0) (90, 40, 90) else (70, 70, 80)
    } else if (race_kind == 2) {
        if (hero_type == 0) (120, 60, 50) else (100, 50, 60)
    } else {
        if (hero_type == 0) (110, 70, 60) else (90, 80, 50)
    }
}

fun get_enemy_stats(enemy_kind: u8, wave: u64): (u64, u64) {
    let base_health = 100 * wave;
    let base_speed = 50;
    if (enemy_kind == 0) {
        // Golem
        (base_health, base_speed)
    } else if (enemy_kind == 1) {
        // Troll
        (base_health / 2, base_speed + 20)
    } else {
        // Dragão
        (base_health * 2, base_speed + 10)
    }
}

fun get_equipment_stats(equipment_type: u8): (u64, u64, u64) {
    if (equipment_type == 0) {
        // Arma
        (20, 0, 0)
    } else if (equipment_type == 1) {
        // Armadura
        (0, 50, 0)
    } else {
        // Amuleto
        (0, 0, 10)
    }
}

#[test_only]
use sui::test_scenario::{Self as ts};

#[test_only]
fun create_counter_for_test(ctx: &mut TxContext): ArmyCounter {
    ArmyCounter { id: object::new(ctx), total_armies_created: 0 }
}

#[test]
#[allow(unused_variable)]
fun test_form_army_and_increment_counter() {
    let deployer = @0xDEB;
    let player1 = @0xABC;
    let player2 = @0xDEF;
    let mut scenario = ts::begin(deployer);

    {
        // Agora a função de teste está no mesmo escopo, então podemos chamá-la diretamente
        let counter = create_counter_for_test(ts::ctx(&mut scenario));
        transfer::public_share_object(counter);
    };
    ts::next_tx(&mut scenario, deployer);

    // Primeiro Jogador
    ts::next_tx(&mut scenario, player1);
    {
        let mut counter = ts::take_shared<ArmyCounter>(&mut scenario);
        form_army(b"Army One", 0, &mut counter, ts::ctx(&mut scenario));
        // Agora podemos acessar o campo diretamente porque estamos no mesmo módulo
        assert!(counter.total_armies_created == 1, 0);
        ts::return_shared(counter);
    };
    ts::next_tx(&mut scenario, player1);
    let army1 = ts::take_from_address<Army>(&scenario, player1);
    // E também podemos acessar este campo diretamente
    assert!(army1.army_number == 0, 1);

    // Limpamos os outros objetos para evitar erros de 'unused'
    let hero1 = ts::take_from_address<Hero>(&scenario, player1);
    let tower1 = ts::take_from_address<Tower>(&scenario, player1);
    let equipment1 = ts::take_from_address<Equipment>(&scenario, player1);
    ts::return_to_address(player1, army1);
    ts::return_to_address(player1, hero1);
    ts::return_to_address(player1, tower1);
    ts::return_to_address(player1, equipment1);

    // Segundo Jogador
    ts::next_tx(&mut scenario, player2);
    {
        let mut counter = ts::take_shared<ArmyCounter>(&mut scenario);
        form_army(b"Army Two", 1, &mut counter, ts::ctx(&mut scenario));
        assert!(counter.total_armies_created == 2, 2);
        ts::return_shared(counter);
    };
    ts::next_tx(&mut scenario, player2);
    let army2 = ts::take_from_address<Army>(&scenario, player2);
    assert!(army2.army_number == 1, 3);

    // Limpamos os objetos do segundo jogador
    let hero2 = ts::take_from_address<Hero>(&scenario, player2);
    let tower2 = ts::take_from_address<Tower>(&scenario, player2);
    let equipment2 = ts::take_from_address<Equipment>(&scenario, player2);
    ts::return_to_address(player2, army2);
    ts::return_to_address(player2, hero2);
    ts::return_to_address(player2, tower2);
    ts::return_to_address(player2, equipment2);

    ts::end(scenario);
}
