<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { collection, addDoc, onSnapshot, query, where, deleteDoc, updateDoc, doc } from 'firebase/firestore'
import { auth, db } from '../firebase/config'

const descricao   = ref('')
const valor       = ref('')
const despesas    = ref([])
const aviso       = ref('')

// Modal
const despesaSelecionada = ref(null)

// Modo edição dentro do modal
const editando       = ref(false)
const editDescricao  = ref('')
const editValor      = ref('')
const avisoModal     = ref('')

let unsubscribe = null

// ── CREATE ──
const salvarDespesa = async () => {
  aviso.value = ''
  if (!descricao.value || !valor.value) {
    aviso.value = 'Preencha descricao e valor.'
    return
  }
  await addDoc(collection(db, 'financas'), {
    descricao: descricao.value,
    valor: Number(valor.value),
    userId: auth.currentUser.uid
  })
  descricao.value = ''
  valor.value = ''
}

// ── READ ──
const ouvirDespesas = () => {
  const q = query(
    collection(db, 'financas'),
    where('userId', '==', auth.currentUser.uid)
  )
  unsubscribe = onSnapshot(q, (snapshot) => {
    despesas.value = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data()
    }))
  })
}

// ── MODAL ──
const verDetalhe = (item) => {
  despesaSelecionada.value = item
  editando.value = false
  avisoModal.value = ''
}

const fecharModal = () => {
  despesaSelecionada.value = null
  editando.value = false
  avisoModal.value = ''
}

// ── EDITAR ──
const iniciarEdicao = () => {
  editDescricao.value = despesaSelecionada.value.descricao
  editValor.value     = despesaSelecionada.value.valor
  editando.value      = true
  avisoModal.value    = ''
}

const salvarEdicao = async () => {
  avisoModal.value = ''
  if (!editDescricao.value || !editValor.value) {
    avisoModal.value = 'Preencha todos os campos.'
    return
  }
  await updateDoc(doc(db, 'financas', despesaSelecionada.value.id), {
    descricao: editDescricao.value,
    valor: Number(editValor.value)
  })
  // Atualiza o objeto local do modal
  despesaSelecionada.value = {
    ...despesaSelecionada.value,
    descricao: editDescricao.value,
    valor: Number(editValor.value)
  }
  editando.value = false
}

// ── EXCLUIR ──
const excluirDespesa = async () => {
  await deleteDoc(doc(db, 'financas', despesaSelecionada.value.id))
  fecharModal()
}

onMounted(() => {
  if (auth.currentUser) ouvirDespesas()
})

onBeforeUnmount(() => {
  if (unsubscribe) unsubscribe()
})
</script>

<template>
  <section class="card">

    <h1><i class="fa-solid fa-chart-line"></i> Dashboard</h1>
    <p class="muted">Somente usuarios logados podem acessar esta tela.</p>

    <div class="form-row">
      <input v-model="descricao" placeholder="Descricao (ex: Pizza)" />
      <input v-model="valor" type="number" step="0.01" placeholder="Valor" />
      <button @click="salvarDespesa">
        <i class="fa-solid fa-plus"></i> Salvar
      </button>
    </div>

    <p v-if="aviso" class="error">
      <i class="fa-solid fa-triangle-exclamation"></i> {{ aviso }}
    </p>

    <h3>Minhas despesas</h3>

    <ul v-if="despesas.length">
      <li
        v-for="item in despesas"
        :key="item.id"
        style="cursor:pointer; display:flex; justify-content:space-between; align-items:center; padding: 6px 0;"
      >
        <span><strong>{{ item.descricao }}</strong> — R$ {{ item.valor }}</span>
        <button @click="verDetalhe(item)" style="margin-left:12px;">
          <i class="fa-solid fa-eye"></i> Ver detalhe
        </button>
      </li>
    </ul>

    <p v-else class="muted">Ainda nao ha despesas cadastradas.</p>

  </section>

  <!-- ── MODAL ── -->
  <div v-if="despesaSelecionada" class="modal-overlay" @click.self="fecharModal">
    <section class="card modal">

      <h2><i class="fa-solid fa-receipt"></i> Detalhe da Despesa</h2>

      <!-- MODO VISUALIZAÇÃO -->
      <template v-if="!editando">
        <p>
          <strong>Descrição</strong>
          <span>{{ despesaSelecionada.descricao }}</span>
        </p>
        <p>
          <strong>Valor</strong>
          <span style="color: var(--success)">R$ {{ despesaSelecionada.valor }}</span>
        </p>

        <div class="actions" style="margin-top: 20px;">
          <!-- Editar -->
          <button @click="iniciarEdicao">
            <i class="fa-solid fa-pen"></i> Editar
          </button>

          <!-- Excluir -->
          <button
            class="secondary"
            style="color: var(--danger); border-color: rgba(255,107,107,0.3);"
            @click="excluirDespesa"
          >
            <i class="fa-solid fa-trash"></i> Excluir
          </button>

          <!-- Fechar -->
          <button class="secondary" @click="fecharModal">
            <i class="fa-solid fa-xmark"></i> Fechar
          </button>
        </div>
      </template>

      <!-- MODO EDIÇÃO -->
      <template v-else>
        <div class="field">
          Descrição
          <input v-model="editDescricao" placeholder="Descrição" />
        </div>
        <div class="field">
          Valor
          <input v-model="editValor" type="number" step="0.01" placeholder="Valor" />
        </div>

        <p v-if="avisoModal" class="error">
          <i class="fa-solid fa-triangle-exclamation"></i> {{ avisoModal }}
        </p>

        <div class="actions" style="margin-top: 8px;">
          <!-- Salvar edição -->
          <button @click="salvarEdicao">
            <i class="fa-solid fa-check"></i> Salvar
          </button>

          <!-- Cancelar edição -->
          <button class="secondary" @click="editando = false">
            <i class="fa-solid fa-xmark"></i> Cancelar
          </button>
        </div>
      </template>

    </section>
  </div>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(5,8,16,0.8);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  animation: overlayIn 0.2s ease;
}

@keyframes overlayIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}

.modal {
  max-width: 440px;
  width: 100%;
  animation: modalPop 0.35s cubic-bezier(0.34,1.56,0.64,1) both;
}

@keyframes modalPop {
  from { opacity: 0; transform: scale(0.85) translateY(20px); }
  to   { opacity: 1; transform: scale(1) translateY(0); }
}
</style>