import Phaser from 'phaser';
import { GardenScene } from './game/GardenScene';
import garden from './content/garden.json';
import './styles.css';

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'garden',
  width: garden.width,
  height: garden.height,
  backgroundColor: '#dfecf2',
  scene: [GardenScene],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
});
