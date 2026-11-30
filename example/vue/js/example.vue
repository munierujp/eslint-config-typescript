<!-- eslint-disable vue/multi-word-component-names -- サンプル名をexample.vueに統一するため -->
<template>
  <p>{{ message }}</p>
</template>

<script setup>
/**
 * Creates a greeting.
 * @param {string} username - The name to greet.
 * @returns {string} The greeting.
 */
const greet = username => `Hello, ${username}`

const message = greet('Alice')
</script>
