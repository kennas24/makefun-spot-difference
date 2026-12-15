// main.js — bootstrap: fit the 1280×720 stage to the window and start.
import { SpotGame, VIEW_W, VIEW_H } from './game.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');

function fitStage() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
  canvas.style.left = `${Math.floor((window.innerWidth - VIEW_W * scale) / 2)}px`;
  canvas.style.top = `${Math.floor((window.innerHeight - VIEW_H * scale) / 2)}px`;
  canvas.style.position = 'fixed';
}

window.addEventListener('resize', fitStage);
fitStage();
new SpotGame(canvas, status);
