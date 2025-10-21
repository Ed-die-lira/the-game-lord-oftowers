// src/hooks/usePlayerCharacter.ts
import { useCurrentAccount, useSuiClient } from '@mysten/dapp-kit';
import { useEffect, useState, useCallback } from 'react';
import { ARMY_TYPE } from '../config'; // Importamos o tipo do nosso arquivo de configuração

// Definimos uma interface para os dados do exercito que o hook retornará
export interface ArmyData {
    objectId: string;
    name: string;
    army_number: number;
    // Adicione outros campos do seu struct Character aqui (ex: strength, etc.)
}

export function usePlayerArmy() {
    const client = useSuiClient();
    const account = useCurrentAccount();

    // Nossos três estados: os dados, o carregamento e possíveis erros.
    const [army, setArmy] = useState<ArmyData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchArmy = useCallback(async () => {
        if (!account?.address) {
            setIsLoading(false);
            setArmy(null); // Garante que o exercito seja limpo ao desconectar
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            // Buscamos na blockchain APENAS os objetos que correspondem ao nosso tipo de exercito.
            // Esta é a maneira mais eficiente de fazer isso.
            const objects = await client.getOwnedObjects({
                owner: account.address,
                filter: { StructType: ARMY_TYPE },
                options: { showContent: true },
            });

            if (objects.data.length > 0) {
                // Se encontrarmos um ou mais, pegamos o primeiro.
                const armyObject = objects.data[0];
                if (armyObject.data?.content?.dataType === 'moveObject') {
                    const fields = armyObject.data.content.fields as any;
                    setArmy({
                        objectId: armyObject.data!.objectId,
                        name: fields.name,
                        army_number: parseInt(fields.army_number, 10) || 0,
                    });
                } else {
                    setArmy(null);
                }
            } else {
                // Se a busca for bem-sucedida mas não retornar objetos, o jogador não tem exercito.
                setArmy(null);
            }
        } catch (err) {
            console.error('Falha ao buscar Exercito:', err);
            setError('Não foi possível verificar o Exercito. A rede pode estar instável.');
            setArmy(null);
        } finally {
            // Independentemente do resultado, o carregamento termina.
            setIsLoading(false);
        }
    }, [account?.address, client]);

    useEffect(() => {
        fetchArmy();
    }, [fetchArmy]); // O hook roda novamente sempre que a conta ou o cliente mudar

    // O hook retorna um objeto com tudo o que a UI precisa saber.
    return { army, isLoading, error, refetch: fetchArmy };
}