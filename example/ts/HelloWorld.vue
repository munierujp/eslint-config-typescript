<template>
  <p>{{ message }}</p>
</template>

<script setup lang="ts">
/**
 * Creates a greeting.
 * @param username - The name to greet.
 * @returns The greeting.
 */
const greet = (username: string): string => `Hello, ${username}`

const message = greet('Alice')
</script>
