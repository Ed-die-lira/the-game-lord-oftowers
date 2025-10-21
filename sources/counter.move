#[allow(lint(public_entry))]
module the_game_lord_of_towers::counter;

use sui::event;
use sui::object;
use sui::transfer;
use sui::tx_context;

public struct CountUpdateEvent has copy, drop {
    value: u64,
    owner: address,
    message: vector<u8>,
}

public struct Counter has key, store {
    id: object::UID,
    value: u64,
}

public fun create(ctx: &mut tx_context::TxContext): Counter {
    Counter {
        id: object::new(ctx),
        value: 0,
    }
}

public fun increment(counter: &mut Counter, ctx: &tx_context::TxContext) {
    counter.value = counter.value + 1;
    event::emit(CountUpdateEvent {
        value: counter.value,
        owner: tx_context::sender(ctx),
        message: b"Mission completed!",
    });
}

public fun transfer_counter(counter: Counter, recipient: address) {
    transfer::public_transfer(counter, recipient);
}

public fun create_and_transfer(recipient: address, ctx: &mut tx_context::TxContext) {
    let counter = create(ctx);
    transfer_counter(counter, recipient);
}

public fun get_value(counter: &Counter): u64 {
    counter.value
}

public fun reset(counter: &mut Counter, ctx: &tx_context::TxContext) {
    counter.value = 0;
    event::emit(CountUpdateEvent {
        value: counter.value,
        owner: tx_context::sender(ctx),
        message: b"Counter reset!",
    });
}

public fun complete_mission(counter: &mut Counter, ctx: &mut tx_context::TxContext) {
    increment(counter, ctx);
}
