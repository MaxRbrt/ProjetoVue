<script setup>
/**
 * ProfileView.vue — Tela de Perfil do Usuário
 *
 * Propósito: exibir as informações do usuário autenticado
 * e permitir que ele encerre a sessão (logout).
 *
 * Conceitos demonstrados neste componente:
 *  - Pinia: lendo estado e chamando action da authStore
 *  - computed(): derivar dados reativos a partir do estado
 *  - Navegação programática com useRouter
 */

import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/authStore'

// Instância do roteador — usada para redirecionar após logout
const router = useRouter()

// Obtém a instância da store de autenticação
const authStore = useAuthStore()

// Propriedade computada: retorna o e-mail do usuário logado.
// O operador ?. evita erro se user for null.
const userEmail = computed(() => authStore.user?.email || 'Não disponível')

/**
 * sair() — Realiza o logout do usuário
 *
 * Fluxo:
 *  1. Chama a action logout() da authStore
 *  2. Redireciona para a página de login
 */
const sair = async () => {
  await authStore.logout()
  router.push('/login')
}
</script>

<template>
  <section class="card">

    <h1><i class="fa-solid fa-user"></i> Perfil</h1>
    <p class="muted">Informações da conta autenticada.</p>

    <!-- Exibe o e-mail do usuário logado -->
    <p>
      <strong>Email:</strong> {{ userEmail }}
    </p>

    <!-- Botão que chama sair() para encerrar a sessão -->
    <button @click="sair">
      <i class="fa-solid fa-right-from-bracket"></i> Logout
    </button>

  </section>
</template>