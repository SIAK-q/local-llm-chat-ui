
<template>
    <div id="chart"></div>
    <img v-bind:src="msg"  alt="" />
    
</template>

<script setup lang="ts">
import { onMounted, ref, toRaw } from 'vue';
import { EChartsOption, init } from 'echarts';
const props = defineProps({
    info: {
        type: String

    },
    chartData: {
        type: String
    },
    chartType: {
        type: String
    }
})

console.log(props.info)
const msg = props.info

</script>



<style>
.img{
    
}
</style>
