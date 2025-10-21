// Dentro de src/components/CreateArmyScreen.tsx
import { PACKAGE_ID, ARMY_COUNTER_ID } from '../config';
// src/components/CreateArmyScreen.tsx
import { useState } from 'react';
import { useSignAndExecuteTransaction } from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui/transactions';

const raceNames = ['Humano', 'Elfo', 'Anão', 'Orc'];

// Este componente recebe uma função 'onArmyCreated' para notificar o App principal
export function CreateArmyScreen({ onArmyCreated }: { onArmyCreated: () => void }) {
    const { mutate: signAndExecute, isPending } = useSignAndExecuteTransaction();
    const [armyName, setArmyName] = useState('');
    const [selectedRace, setSelectedRace] = useState(0); // 0 = Humano por padrão
    const [error, setError] = useState('');

    const handleFormArmy = () => {
        if (!armyName.trim()) {
            setError('O nome do exército não pode estar em branco.');
            return;
        }
        setError('');

        const txb = new Transaction();
        txb.moveCall({
            target: `${PACKAGE_ID}::the_game_lord_of_towers::form_army`,
            arguments: [
                txb.pure.string(armyName.trim()),
                txb.pure.u8(selectedRace),
                txb.object(ARMY_COUNTER_ID)
            ],
        });
        // log test
        console.log('Transaction created:', txb);

        signAndExecute({ transaction: txb }, {
            onSuccess: (result) => {
                console.log("Exército formado com sucesso!", result);
                alert(`Seu exército "${armyName}" foi formado!`);
                onArmyCreated(); // Chama a função para recarregar os dados no App
            },
            onError: (err) => {
                console.error("Erro ao formar exército:", err);
                setError(err.message);
            }
        });
    };

    return (
        <div style={{ color: 'white', background: 'rgba(0,0,0,0.7)', padding: '30px', borderRadius: '10px' }}>
            <h1>Forme seu Exército</h1>
            <p>Dê um nome ao seu exército e escolha uma raça para liderá-lo à glória.</p>

            <div style={{ margin: '20px 0' }}>
                <input
                    type="text"
                    placeholder="Nome do seu Exército"
                    value={armyName}
                    onChange={(e) => setArmyName(e.target.value)}
                    style={{ padding: '10px', fontSize: '1rem', width: '300px' }}
                />
            </div>

            <div style={{ margin: '20px 0' }}>
                <h4>Escolha sua Raça:</h4>
                {raceNames.map((name, index) => (
                    <button
                        key={name}
                        onClick={() => setSelectedRace(index)}
                        style={{
                            padding: '10px 20px',
                            margin: '5px',
                            fontSize: '1rem',
                            border: selectedRace === index ? '2px solid gold' : '2px solid white',
                            background: selectedRace === index ? 'rgba(255, 215, 0, 0.3)' : 'transparent',
                            color: 'white',
                            cursor: 'pointer'
                        }}
                    >
                        {name}
                    </button>
                ))}
            </div>

            <button
                onClick={handleFormArmy}
                disabled={isPending}
                style={{ padding: '15px 30px', fontSize: '1.2rem', background: 'green', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
            >
                {isPending ? 'Formando...' : 'Formar Exército'}
            </button>

            {error && <p style={{ color: 'red', marginTop: '15px' }}>Erro: {error}</p>}
        </div>
    );
}
