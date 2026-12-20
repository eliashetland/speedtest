<script lang="ts">
  import { onMount } from 'svelte'
  import ArrowLeft from '@lucide/svelte/icons/arrow-left'
  import ArrowRight from '@lucide/svelte/icons/arrow-right'
  import UserX from '@lucide/svelte/icons/user-x'
  import Crown from '@lucide/svelte/icons/crown'
  import LogIn from '@lucide/svelte/icons/log-in'
  import LogOut from '@lucide/svelte/icons/log-out'
  import Play from '@lucide/svelte/icons/play'
  import Plus from '@lucide/svelte/icons/plus'
  import RotateCcw from '@lucide/svelte/icons/rotate-ccw'
  import Zap from '@lucide/svelte/icons/zap'
  import type { ColorId, Duration, GameType, Lobby, Tap } from '../../shared/events.ts'
  import { goFullscreen } from './fullscreen'
  import ColorBadge from './ColorBadge.svelte'
  import ColorIcon from './ColorIcon.svelte'
  import Game from './Game.svelte'
  import { ink } from './ink'
  import Podium from './Podium.svelte'
  import { roomFromLink } from './room-link'
  import RoomQr from './RoomQr.svelte'
  import Scanner from './Scanner.svelte'
  import { socket } from './socket'

  // A Record, so the type-check fails if a game type has no label
  const gameTypes: Record<GameType, string> = { chaos: 'Chaos', duel: 'Duel' }

  const durations: Duration[] = [15, 30, 60]

  let duration = $state<Duration>(15)
  // Duels per player. Unset means everyone meets every opponent twice
  let chosenDuels = $state<number | null>(null)
  let timeLeft = $state(0)
  let name = $state('')
  let gameType = $state<GameType>('chaos')
  // Set when the page was opened from a room's QR code
  const linked = roomFromLink(location.href)
  let code = $state(linked)
  // Joining has two steps: first the room code, then your name
  let hasCode = $state(linked !== '')
  let mode = $state<'menu' | 'create' | 'join'>(linked ? 'join' : 'menu')
  // Drop the room from the address, so a reload starts fresh
  if (linked) history.replaceState(null, '', location.pathname)
  let lobby = $state<Lobby | null>(null)
  let error = $state('')
  let connected = $state(socket.connected)

  let me = $derived(lobby?.players.find((p) => p.id === socket.id))

  let isHost = $derived(lobby?.hostId === socket.id)
  let contestants = $derived(lobby?.players.filter((p) => p.playing) ?? [])

  const MAX_DUELS = 30 // per player, the server's limit too
  // With an odd number of players, only even numbers of duels add up
  let duelStep = $derived(contestants.length % 2 ? 2 : 1)
  let everyoneTwice = $derived(Math.min(MAX_DUELS, Math.max(1, contestants.length - 1) * 2))
  let duels = $derived(Math.min(MAX_DUELS, Math.ceil((chosenDuels ?? everyoneTwice) / duelStep) * duelStep))

  function create() {
    error = ''
    socket.emit('lobby:create', name, gameType, (result) => {
      if (result.ok) code = result.code
      else error = result.error
    })
  }

  function show(next: typeof mode) {
    mode = next
    if (next === 'menu') {
      code = ''
      hasCode = false
    }
    error = ''
  }

  function showError(result: { ok: true } | { ok: false; error: string }) {
    if (!result.ok) error = result.error
  }

  function start() {
    goFullscreen()
    error = ''
    socket.emit('game:start', { duration, duels }, showError)
  }

  function end() {
    error = ''
    socket.emit('game:end', showError)
  }

  function setPlaying(playing: boolean) {
    error = ''
    socket.emit('lobby:playing', playing, showError)
  }

  function changeGame(next: GameType) {
    error = ''
    socket.emit('lobby:game', next, showError)
  }

  function kick(playerId: string) {
    error = ''
    socket.emit('lobby:kick', playerId, showError)
  }

  function join(previousColor?: ColorId | null) {
    error = ''
    socket.emit('lobby:join', name, code, (result) => {
      if (!result.ok) {
        // A first attempt goes back to the code step, a failed rejoin to the start screen
        const rejoining = lobby !== null
        lobby = null
        if (rejoining) show('menu')
        else hasCode = false
        error = result.error
      } else if (previousColor) {
        pick(previousColor)
      }
    })
  }

  function pick(color: ColorId) {
    error = ''
    socket.emit('lobby:color', color, (result) => {
      if (!result.ok) error = result.error
    })
  }

  function back() {
    if (mode === 'join' && hasCode) {
      hasCode = false
      error = ''
    } else {
      show('menu')
    }
  }

  const colorOf = (id: ColorId | null) => lobby?.colors.find((c) => c.id === id)

  function leave() {
    socket.emit('lobby:leave')
    lobby = null
    code = ''
    show('menu')
  }

  onMount(() => {
    const onConnect = () => {
      connected = true
      // The server forgets us on disconnect, so rejoin after a reconnect
      if (lobby) {
        code = lobby.code
        join(me?.color)
      }
    }
    const onDisconnect = () => (connected = false)
    const onUpdate = (next: Lobby) => {
      lobby = next
      timeLeft = next.timeLeft
    }

    socket.on('connect', onConnect)
    socket.on('disconnect', onDisconnect)
    const onKicked = () => {
      lobby = null
      code = ''
      show('menu')
      error = 'The host removed you from the room'
    }

    // During a game only the changes are sent
    const onTap = (tap: Tap) => {
      const find = (id: string) => lobby?.players.find((p) => p.id === id)
      const scorer = find(tap.scorerId)
      if (scorer) Object.assign(scorer, { score: tap.score, fastest: tap.fastest })
      for (const { playerId, slot, color } of tap.changes) {
        const player = find(playerId)
        if (player) player.slots[slot] = color
      }
    }

    socket.on('lobby:update', onUpdate)
    socket.on('game:tap', onTap)
    socket.on('lobby:kicked', onKicked)

    return () => {
      socket.off('connect', onConnect)
      socket.off('disconnect', onDisconnect)
      socket.off('lobby:update', onUpdate)
      socket.off('game:tap', onTap)
      socket.off('lobby:kicked', onKicked)
    }
  })
</script>

<!-- Ask before a reload or closed tab drops you out of a room -->
<svelte:window onbeforeunload={(e) => { if (lobby) e.preventDefault() }} />

{#snippet leaveButton()}
  <button class="btn danger" onclick={leave}>Leave room <LogOut size={20} /></button>
{/snippet}

{#snippet alert()}
  {#if error}<p class="alert" role="alert">{error}</p>{/if}
{/snippet}

{#if !connected}
  <p class="connecting" role="status">Connecting…</p>
{/if}

{#if lobby?.phase === 'playing'}
  <Game {lobby} {timeLeft} {isHost} onend={end} />
{:else if lobby?.phase === 'finished'}
  <main class="screen">
    <h2>Time's up!</h2>
    <Podium players={contestants} colors={lobby.colors} myId={socket.id} />
    {#if contestants.length > 3}
      <ol class="players">
        {#each contestants.toSorted((a, b) => b.score - a.score).slice(3) as player (player.id)}
          <li class={["card", player.id === socket.id && "mine"]}>
            <span class="rank">{contestants.filter((p) => p.score > player.score).length + 1}</span>
            <ColorBadge color={colorOf(player.color)} />
            <span class="name">{player.name}{player.id === socket.id ? ' (you)' : ''}</span>
            <strong class="score">{player.score}</strong>
          </li>
        {/each}
      </ol>
    {/if}
    <div class="actions">
      {@render alert()}
      {#if isHost}
        <button class="btn primary" disabled={!connected} onclick={end}>Back to lobby <RotateCcw size={20} /></button>
      {:else}
        <p class="muted">Waiting for the host…</p>
      {/if}
      {@render leaveButton()}
    </div>
  </main>
{:else if lobby}
  <main class="screen">
    <header class="room">
      <h2>{gameTypes[lobby.gameType]}</h2>
    </header>

    <RoomQr code={lobby.code} />

    <div>
      <p class="muted">Room code</p>
      <h2 class="code">{lobby.code}</h2>
    </div>

    <ul class="players">
      {#each lobby.players as player (player.id)}
        <li class="card">
          {#if player.playing}
            <ColorBadge color={colorOf(player.color)} />
          {/if}
          <span class="name">{player.name}{player.id === socket.id ? ' (you)' : ''}</span>
          {#if !player.playing}<span class="muted">Managing</span>{/if}
          {#if player.id === lobby.hostId}
            <span class="host" role="img" aria-label="Host"><Crown size={20} /></span>
          {:else if isHost}
            <button class="kick" aria-label="Remove {player.name}" disabled={!connected} onclick={() => kick(player.id)}>
              <UserX size={20} />
            </button>
          {/if}
        </li>
      {/each}
    </ul>

    {#if isHost}
      <fieldset class="segmented">
        <legend>Game type</legend>
        {#each Object.entries(gameTypes) as [id, label] (id)}
          <label>
            <input type="radio" name="room-game" checked={lobby.gameType === id} onchange={() => changeGame(id as GameType)} />
            {label}
          </label>
        {/each}
      </fieldset>
    {/if}

    {#if isHost && me}
      <fieldset class="segmented">
        <legend>Your role</legend>
        <label>
          <input type="radio" name="role" checked={me.playing} onchange={() => setPlaying(true)} />
          Play
        </label>
        <label>
          <input type="radio" name="role" checked={!me.playing} onchange={() => setPlaying(false)} />
          Only manage
        </label>
      </fieldset>
    {/if}

    {#if me?.playing}
    <h3>Pick your color</h3>
    <div class="colors">
      {#each lobby.colors as color (color.id)}
        {const owner = $derived(lobby?.players.find((p) => p.color === color.id))}
        <button
          class="color"
          style:background={color.hex}
          style:color={ink(color.id)}
          aria-label={color.name}
          aria-pressed={me?.color === color.id}
          disabled={!connected || (owner && owner.id !== me?.id)}
          onclick={() => pick(color.id)}
        >
          <ColorIcon id={color.id} size={32} />
        </button>
      {/each}
    </div>
    {/if}

    <div class="actions">
      {@render alert()}
      <p class="muted" role="status">
        {#if lobby.ready}
          {isHost ? 'Ready to start!' : 'Waiting for the host to start…'}
        {:else if contestants.length < lobby.minPlayers}
          Waiting for at least {lobby.minPlayers} players…
        {:else}
          Waiting for everyone to pick a color…
        {/if}
      </p>
      {#if isHost}
        {#if lobby.gameType === 'chaos'}
          <fieldset class="segmented">
            <legend>Game length</legend>
            {#each durations as seconds (seconds)}
              <label><input type="radio" bind:group={duration} value={seconds} /> {seconds}s</label>
            {/each}
          </fieldset>
        {:else}
          <div>
            <h3>Duels per player</h3>
            <div class="stepper">
              <button class="btn secondary" aria-label="Fewer duels" disabled={duels <= duelStep} onclick={() => (chosenDuels = duels - duelStep)}>−</button>
              <strong>{duels}</strong>
              <button class="btn secondary" aria-label="More duels" disabled={duels >= MAX_DUELS} onclick={() => (chosenDuels = duels + duelStep)}>+</button>
            </div>
            <p class="muted">{(contestants.length * duels) / 2} duels in total</p>
          </div>
        {/if}
        <button class="btn primary" disabled={!connected || !lobby.ready} onclick={start}>
          Start game <Play size={20} />
        </button>
      {/if}
      {@render leaveButton()}
    </div>
  </main>
{:else if mode === 'menu'}
  <main class="screen home">
    <h1><Zap size={56} fill="currentColor" aria-hidden="true" />Speedtest</h1>
    <div class="stack">
      {@render alert()}
      <button class="btn primary" onclick={() => { goFullscreen(); show('create') }}>Create room <Plus size={22} /></button>
      <button class="btn secondary" onclick={() => { goFullscreen(); show('join') }}>Join room <LogIn size={22} /></button>
    </div>
  </main>
{:else}
  <main class="screen">
    <button class="back" aria-label="Back" onclick={back}><ArrowLeft /></button>
    <h2>{mode === 'create' ? 'Create room' : 'Join room'}</h2>
    {#if mode === 'join' && !hasCode}
      <Scanner onscan={(room) => { code = room; hasCode = true; error = '' }} />
      <form onsubmit={(e) => { e.preventDefault(); hasCode = true; error = '' }}>
        <label class="field">
          Room code
          <input class="code" bind:value={code} maxlength="8" autocomplete="off" autocapitalize="characters" required />
        </label>
        <div class="actions">
          {@render alert()}
          <button class="btn primary">Next <ArrowRight size={22} /></button>
        </div>
      </form>
    {:else}
      <form onsubmit={(e) => { e.preventDefault(); goFullscreen(); mode === 'create' ? create() : join() }}>
        <label class="field">
          Your name
          <input bind:value={name} maxlength="20" autocomplete="nickname" required />
        </label>
        {#if mode === 'create'}
          <fieldset class="segmented">
            <legend>Game type</legend>
            {#each Object.entries(gameTypes) as [id, label] (id)}
              <label><input type="radio" bind:group={gameType} value={id} /> {label}</label>
            {/each}
          </fieldset>
        {/if}
        <div class="actions">
          {@render alert()}
          <button class="btn primary" disabled={!connected}>
            {#if mode === 'create'}Create room <Plus size={22} />{:else}Join room <LogIn size={22} />{/if}
          </button>
        </div>
      </form>
    {/if}
  </main>
{/if}
