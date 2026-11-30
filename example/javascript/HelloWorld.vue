<script setup>
/**
 * Creates a greeting.
 * @param {string} username - The name to greet.
 * @returns {string} The greeting.
 */
const greet = username => `Hello, ${username}`

const message = greet('Alice')
</script>

<template>
  <p>{{ message }}</p>
</template>
