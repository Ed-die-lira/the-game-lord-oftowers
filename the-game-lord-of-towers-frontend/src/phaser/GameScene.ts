// src/phaser/GameScene.ts
import Phaser from 'phaser';
import type { ArmyData } from '../hooks/usePlayerArmy';

// Vamos definir os IDs dos nossos tiles da camada 'meta' para manter o código limpo.
// IMPORTANTE: Estes números dependem da ordem dos seus tiles no `meta-tileset.png`.
// O primeiro tile (canto superior esquerdo) é o ID 0. O próximo à direita é 1, e assim por diante.
// Assumindo que o vermelho é o primeiro e o azul é o segundo:
const META_TILE_ID = {
    PATH: 0,      // ID do tile vermelho (caminho)
    BUILD_ZONE: 1 // ID do tile azul (zona de construção)
};

export class GameScene extends Phaser.Scene {
    private armyData?: ArmyData;
    private hero: Phaser.GameObjects.Sprite | null = null;
    private metaLayer: Phaser.Tilemaps.TilemapLayer | null = null; // Guardamos uma referência para a camada de lógica
    private draggingSprite: Phaser.GameObjects.Sprite | null = null; // Um sprite para a pré-visualização

    constructor() {
        super('GameScene');
    }

    init(data: { army: ArmyData }) {
        this.armyData = data.army;
    }

    preload() {
        // --- Carregamento dos Assets ---
        // Tilesets (os nomes aqui devem corresponder aos nomes que você deu no Tiled)
        this.load.image('terrain-tileset', 'assets/terrain-tileset.png');
        this.load.image('red-tile', 'assets/red-tile.png');
        this.load.image('blue-tile', 'assets/blue-tile.png');

        // Tilemap
        this.load.tilemapTiledJSON('map', 'assets/level1.json');

        // Sprites
        this.load.image('hero_sprite', 'assets/hero.png');
        this.load.image('tower_sprite', 'assets/tower.png');
    }

    create() {
        // --- Criação do Mapa ---
        const map = this.make.tilemap({ key: 'map' });
        const terrainTiles = map.addTilesetImage('terrain-tileset', 'terrain-tileset');
        const redTile = map.addTilesetImage('red-tile.png', 'red-tile');
        const blueTile = map.addTilesetImage('blue-tile.png', 'blue-tile');

        if (!terrainTiles || !redTile || !blueTile) {
            console.error("ERRO CRÍTICO: Falha ao carregar tilesets. Verifique os nomes no Tiled e no código.");
            return;
        }

        const bgLayer = map.createLayer('background', terrainTiles, 0, 0);
        this.metaLayer = map.createLayer('meta', [redTile, blueTile], 0, 0);

        // Ajusta o mapa para a tela cheia
        const { width: screenWidth, height: screenHeight } = this.scale;
        const scale = Math.max(screenWidth / bgLayer.width, screenHeight / bgLayer.height);
        bgLayer.setScale(scale);
        this.metaLayer.setScale(scale); // A camada de meta-dados também precisa ser escalada
        this.metaLayer.setVisible(false);

        // --- Configuração da Lógica de Jogo ---
        this.setupDragAndDrop();
        this.createHUD(screenWidth, screenHeight);
    }

    setupDragAndDrop() {
        this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
            if (this.draggingSprite) {
                this.draggingSprite.setPosition(pointer.x, pointer.y);
            }
        });

        this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
            if (this.draggingSprite) {
                const type = this.draggingSprite.getData('type');
                if (type === 'hero') {
                    this.placeHero(this.draggingSprite, pointer.x, pointer.y);
                } else if (type === 'tower') {
                    this.placeTower(this.draggingSprite, pointer.x, pointer.y);
                } else {
                    this.draggingSprite.destroy();
                }
                this.draggingSprite = null;
            }
        });
    }

    createHUD(screenWidth: number, screenHeight: number) {
        const hudX = screenWidth - 100;
        const hudY = 100;
        this.add.rectangle(hudX, hudY + 50, 120, 200, 0x000000, 0.5).setOrigin(0.5);

        const heroIcon = this.add.sprite(hudX, hudY, 'hero_sprite')
            .setInteractive({ useHandCursor: true })
            .setScale(0.2).setOrigin(0.5, 0);

        heroIcon.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
            if (this.draggingSprite) return;
            this.draggingSprite = this.add.sprite(pointer.x, pointer.y, 'hero_sprite')
                .setScale(0.2)
                .setAlpha(0.6)
                .setData('type', 'hero');
        });

        const towerIcon = this.add.sprite(hudX, hudY + 100, 'tower_sprite')
            .setInteractive({ useHandCursor: true })
            .setScale(0.25).setOrigin(0.5, 0);

        towerIcon.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
            if (this.draggingSprite) return;
            this.draggingSprite = this.add.sprite(pointer.x, pointer.y, 'tower_sprite')
                .setScale(0.25)
                .setAlpha(0.6)
                .setData('type', 'tower');
        });
    }

    placeHero(heroSprite: Phaser.GameObjects.Sprite, x: number, y: number) {
        if (!this.metaLayer) {
            heroSprite.destroy();
            return;
        }

        const tile = this.metaLayer.getTileAtWorldXY(x, y);

        if (tile && tile.index === META_TILE_ID.PATH) {
            if (this.hero) {
                this.hero.setPosition(x, y);
                heroSprite.destroy();
            } else {
                heroSprite.setPosition(x, y);
                heroSprite.setAlpha(1);
                this.hero = heroSprite;
            }
            console.log(`Herói posicionado em (${x.toFixed(0)}, ${y.toFixed(0)})`);
        } else {
            console.log("Heróis só podem ser posicionados no caminho.");
            heroSprite.destroy();
        }
    }

    placeTower(towerSprite: Phaser.GameObjects.Sprite, x: number, y: number) {
        if (!this.metaLayer) {
            towerSprite.destroy();
            return;
        }

        const tile = this.metaLayer.getTileAtWorldXY(x, y);

        if (tile && tile.index === META_TILE_ID.BUILD_ZONE) {
            towerSprite.setPosition(x, y);
            towerSprite.setAlpha(1);
            console.log(`Torre construída em (${x.toFixed(0)}, ${y.toFixed(0)})`);
        } else {
            console.log("Torres só podem ser construídas em zonas designadas.");
            towerSprite.destroy();
        }
    }

    update() {
        // Lógica principal do jogo que roda a cada frame
    }
}