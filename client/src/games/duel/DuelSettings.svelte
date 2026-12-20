<script lang="ts">
  import { optionIcons } from '../../lib/option-icons'
  import NumberPicker from '../../components/NumberPicker.svelte'
  import { MAX_DUELS } from '../../lib/options'
  import { session } from '../../lib/session.svelte'
</script>

<div>
  <h3><optionIcons.duels size={16} />Duels per player</h3>
  <NumberPicker
    label="Duels per player"
    noun="duels"
    value={session.duels}
    min={session.duelStep}
    max={MAX_DUELS}
    step={session.duelStep}
    onchange={(duels) => (session.chosenDuels = duels)}
  />
  <p class="muted">{(session.contestants.length * session.duels) / 2} duels in total</p>
</div>
