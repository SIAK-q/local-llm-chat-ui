<template>
  <div class="common-layout">
    <el-container>
      <el-aside width="350px">
        <HelloWorld></HelloWorld>
      </el-aside>
      <el-container>
        <el-header>
          <Header></Header>
        </el-header>
        <el-main height="1000px">
          <CodeBorder></CodeBorder>
          <el-footer>
            <Footer></Footer>
          </el-footer>
        </el-main>

      </el-container>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import HelloWorld from './components/HelloWorld.vue';

import CodeBorder from './components/CodeBorder.vue';
import Footer from './components/Footer.vue';
import Header from './components/Header.vue';

// This starter template is using Vue 3 <script setup> SFCs
// Check out https://vuejs.org/api/sfc-script-setup.html#script-setup
</script>



<style>
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  color: #2c3e50;
  margin-top: 60px;
}
</style>
