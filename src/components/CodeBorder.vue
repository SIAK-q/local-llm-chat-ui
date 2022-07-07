<template>
  <div style="margin: " />
  <el-input v-model="textarea2" :autosize="{ minRows: 20, maxRows: 100 }" type="textarea" placeholder="Please input"
    class="w-50 m-2" size="large" />
</template>

<script lang="ts" setup>
import { ref } from 'vue'
const textarea1 = ref('')
const textarea2 = ref('')
</script>
