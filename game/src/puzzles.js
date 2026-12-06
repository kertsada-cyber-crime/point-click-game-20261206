// The puzzle chain — every step follows from the story, never from
// combining everything with everything:
//   talk to Bram (he gives the oil) → read the letter (the hint) → take the
//   storm lantern → oil it → light it at the brazier → unlock the lamp-room
//   door with the brass key → carry the lit lantern inside → the lamp wakes.

import { openBramDialogue, openLetter, closeDialogue } from './dialogue.js';
import { playPickup, playPour, playStrike, playCreak, playChime, playDenied } from './sound.js';

export function runHotspotAction(g, action) {
  switch (action) {
    case 'talk-bram': {
      g.dialogue = openBramDialogue(g);
      if (g.flags.talked === 0) g.flags.talked = 0; // stage advances when oil is given
      break;
    }
    case 'take-lantern': {
      if (g.flags.lantern !== 'hook') {
        g.toast = 'The hook is empty — the lantern is with you.';
        break;
      }
      g.flags.lantern = 'held';
      g.inventory.push('lantern');
      playPickup();
      g.toast = 'You take the storm lantern from its hook. Its wick is dry.';
      break;
    }
    case 'brazier': {
      if (g.flags.lampLit) {
        g.toast = 'The brazier still burns, small beside the great lamp.';
        break;
      }
      if (g.selected === 'oiled-lantern' && g.flags.lantern === 'oiled') {
        g.flags.lantern = 'lit';
        g.inventory[g.inventory.indexOf('oiled-lantern')] = 'lit-lantern';
        g.selected = null;
        playStrike();
        g.toast = 'The lantern catches! A small brave flame, cupped against the wind.';
        break;
      }
      if (g.flags.lantern === 'lit') {
        g.toast = 'Your lantern is already lit — carry it to the lamp room.';
        break;
      }
      if (g.flags.lantern === 'held' || g.flags.lantern === 'oiled') {
        g.toast = g.flags.lantern === 'held'
          ? 'The wick is dry — it needs oil before any flame will take.'
          : 'The wick is oiled. Light it here, out of the wind.';
        playDenied();
        break;
      }
      g.toast = 'A brazier, cold in the rain. A sheltered flame could live here.';
      break;
    }
    case 'door': {
      if (g.flags.door === 'locked') {
        if (g.selected === 'brass-key') {
          g.flags.door = 'unlocked';
          g.selected = null;
          playCreak();
          g.toast = 'The brass key turns. The lamp-room door stands unlocked.';
        } else {
          playDenied();
          g.toast = 'Locked. The keyhole is brass — Grandma’s key, surely.';
        }
        break;
      }
      if (g.flags.lantern === 'lit') {
        g.flags.door = 'open';
        g.flags.lampLit = true;
        g.flags.endingAt = g.time;
        playChime();
        g.toast = '';
        break;
      }
      g.toast = 'Too dark inside to climb. You need a lit lantern to carry in.';
      playDenied();
      break;
    }
    case 'look-boat': {
      g.toast = 'The Gull’s Rest, Bram’s boat, riding out the storm at her rope.';
      break;
    }
    case 'look-lamp': {
      g.toast = g.flags.lampLit
        ? 'The great lamp burns! Its beam is sweeping the sea.'
        : 'Dark. The great lamp is cold, and the sea beyond is black.';
      break;
    }
    default:
      break;
  }
}

// Using one inventory item on another: the only combine in the game, and it
// is the one the story asks for — oil into the lantern.
export function useItemOnItem(g, heldId, targetId) {
  if (heldId === 'oil-can' && targetId === 'lantern') {
    g.flags.lantern = 'oiled';
    g.inventory[g.inventory.indexOf('lantern')] = 'oiled-lantern';
    g.selected = null;
    playPour();
    g.toast = 'You pour the oil in slow. The wick drinks it dark.';
    return true;
  }
  if (heldId === 'letter' || targetId === 'letter') {
    g.dialogue = openLetter(g);
    return true;
  }
  g.toast = 'Those two don’t belong together.';
  playDenied();
  return false;
}

// Clicking an inventory item with nothing held: select it, or read the letter.
export function useInventoryItem(g, id) {
  if (id === 'letter') {
    g.dialogue = openLetter(g);
    return;
  }
  g.selected = g.selected === id ? null : id;
}

export function resetGame(g) {
  g.flags = {
    talked: 0,
    letterRead: false,
    letterHint: false,
    lantern: 'hook',
    door: 'locked',
    lampLit: false,
    endingAt: null,
  };
  g.inventory = ['brass-key', 'letter'];
  g.selected = null;
  g.dialogue = null;
  g.toast = 'Rain on the rocks. The lamp is dark, and a ship is coming in.';
  g.mira.x = 420;
  g.mira.tx = 420;
  g.mira.walking = false;
  g.mira.face = 1;
  g.pendingAction = null;
  g.endingShown = false;
  g.dawnAmount = 0;
  g.time = 0;
}

export { closeDialogue };
