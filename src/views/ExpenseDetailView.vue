<script setup>
/**
 * ExpenseDetailView.vue — Detalhe de uma Despesa
 *
 * Propósito: ao clicar em uma despesa no Dashboard,
 * exibe um controle (modal) com a descrição e o preço do item.
 *
 * Conceitos demonstrados neste componente:
 *  - useRoute(): ler parâmetros da URL (ex: /expense/abc123)
 *  - ref(): estado local reativo
 *  - onMounted(): buscar dado ao carregar o componente
 *  - Firebase Firestore: leitura de documento por ID (getDoc)
 */

import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

// getDoc  → busca um documento único pelo ID
// doc     → aponta para um documento específico no Firestore
import { getDoc, doc } from 'firebase/firestore'
import { db } from '../firebase/config'

const route  = useRoute()   // Acessa os parâmetros da rota atual
const router = useRouter()  // Usado para voltar à tela anterior

// Estado local da despesa carregada do Firestore
const despesa  = ref(null)  // Objeto com os dados do item
const carregando = ref(true) // Controla exibição de loading
const erro     = ref('')    // Mensagem de erro caso a busca falhe

/**
 * buscarDespesa() — Busca o documento no Firestore pelo ID da URL
 *
 * Fluxo:
 *  1. Lê o :id da URL via route.params.id
 *  2. Busca o documento na coleção "financas"
 *  3. Se existir, salva em despesa.value
 *  4. Se não existir ou der erro, exibe mensagem
 */
const buscarDespesa = async () => {
  try {
    // doc() aponta para o documento específico pelo ID
    const docRef  = doc(db, 'financas', route.params.id)
    const docSnap = await getDoc(docRef)

    if (docSnap.exists()) {
      // Monta o objeto com id + campos do documento
      despesa.value = { id: docSnap.id, ...docSnap.data() }
    } else {
      erro.value = 'Despesa não encontrada.'
    }
  } catch (e) {
    erro.value = 'Erro ao carregar a despesa.'
  } finally {
    // Independente do resultado, encerra o loading
    carregando.value = false
  }
}

// Executa a busca assim que o componente aparecer na tela
onMounted(() => {
  buscarDespesa()
})
</script>

<template>

  <!-- Overlay escuro que cobre a tela simulando um modal -->
  <div class="modal-overlay" @click.self="router.back()">

    <section class="card modal">

      <h2><i class="fa-solid fa-receipt"></i> Detalhe da Despesa</h2>

      <!-- Exibido enquanto o Firestore ainda não respondeu -->
      <p v-if="carregando" class="muted">Carregando...</p>

      <!-- Exibido se ocorrer algum erro na busca -->
      <p v-else-if="erro" class="error">
        <i class="fa-solid fa-triangle-exclamation"></i> {{ erro }}
      </p>

      <!-- Exibido quando a despesa foi carregada com sucesso -->
      <div v-else-if="despesa">
        <p><strong>Descrição:</strong> {{ despesa.descricao }}</p>
        <p><strong>Valor:</strong> R$ {{ despesa.valor }}</p>
      </div>

      <!-- Botão para fechar o modal voltando à tela anterior -->
      <button @click="router.back()">
        <i class="fa-solid fa-arrow-left"></i> Voltar
      </button>

    </section>

  </div>

</template>

<style scoped>
/* Fundo escuro semitransparente cobrindo toda a tela */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

/* O card do modal com largura limitada */
.modal {
  max-width: 400px;
  width: 100%;
}
</style>