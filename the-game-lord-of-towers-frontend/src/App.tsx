// src/App.tsx
import React, { useEffect, useRef } from 'react';
import { useCurrentWallet } from '@mysten/dapp-kit';
import { LoginScreen } from './components/LoginScreen';
import { CreateArmyScreen } from './components/CreateArmyScreen';
import { usePlayerArmy } from './hooks/usePlayerArmy';
import Phaser from 'phaser';
import { GameScene } from './phaser/GameScene';
import '@mysten/dapp-kit/dist/index.css';

function App() {
  const { isConnected } = useCurrentWallet();
  const { army, isLoading, refetch } = usePlayerArmy();

  // Usamos uma 'ref' para guardar a instância do jogo Phaser
  const gameInstance = useRef<Phaser.Game | null>(null);

  // Este useEffect é o "motor" que liga e desliga o jogo
  useEffect(() => {
    // CONDIÇÃO PARA INICIAR O JOGO:
    // Se temos um exército, não estamos carregando, e o jogo ainda não foi criado...
    if (army && !isLoading && !gameInstance.current) {

      const config: Phaser.Types.Core.GameConfig = {
        type: Phaser.AUTO,
        // CORREÇÃO: Usa a largura e altura da janela do navegador
        width: window.innerWidth,
        height: window.innerHeight,
        parent: 'game-container',
        scene: [GameScene],
      };

      const game = new Phaser.Game(config);
      game.scene.start('GameScene', { army });
      gameInstance.current = game;
    }

    // CONDIÇÃO PARA DESTRUIR O JOGO:
    // Se o jogador desconecta (army se torna null) e o jogo existe...
    if (!army && gameInstance.current) {
      console.log("Jogador desconectado ou sem exército. Destruindo a instância do jogo.");
      gameInstance.current.destroy(true);
      gameInstance.current = null;
    }

    // Função de limpeza: garante que o jogo seja destruído se o componente for removido
    return () => {
      if (gameInstance.current) {
        gameInstance.current.destroy(true);
        gameInstance.current = null;
      }
    };
  }, [army, isLoading]); // O efeito roda sempre que 'army' ou 'isLoading' mudam

  const renderContent = () => {
    if (isLoading) {
      return <h2>Verificando seu exército...</h2>;
    }

    // Se temos um exército, renderizamos APENAS o container onde o jogo vai aparecer.
    // O texto "Jogo em Andamento" e o nome do exército serão renderizados DENTRO do Phaser.
    if (army) {
      return (
        // Esta é a div onde o Phaser vai renderizar o canvas do jogo.
        // O ID 'game-container' é crucial.
        <div id="game-container" />
      );
    }

    // Se não houver exército, mostramos a tela de criação.
    return <CreateArmyScreen onArmyCreated={refetch} />;
  };

  return (
    <div>
      {!isConnected && <LoginScreen />}
      {isConnected && renderContent()}
    </div>
  );
}

export default App;