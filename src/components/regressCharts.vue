<script setup lang="ts">
import { onMounted, ref, toRaw } from 'vue';
import { color, EChartsOption, init } from 'echarts';
const props = defineProps({
    info: {
        type: Object,
        default: [Object]

    },
    chartData: {
        type: String
    },
    chartType: {
        type: String
    }
})
const dataSet = props.info
const dataSetKey = Object.keys(dataSet)
const dataSetValue = Object.values(dataSet)
const e = dataSetKey.findIndex((e) => e === props.chartData)
console.log(dataSetKey[e])

const dataChart = toRaw(dataSetValue[e][1])
var dataMin1 = dataChart[0][0]
var dataMax1 = dataChart[0][0]
var dataMin2 = dataChart[0][1]
var dataMax2 = dataChart[0][1]
console.log(dataMin1)
console.log(dataMax1)
console.log(dataChart)
dataChart.forEach((element: any) => {


    dataMin1 = (Math.abs(element[0])) < (Math.abs(dataMin1)) ? element[0] : dataMin1

    dataMax1 = (Math.abs(element[0])) > (Math.abs(dataMax1)) ? element[0] : dataMax1

    dataMin2 = (Math.abs(element[1])) < (Math.abs(dataMin2)) ? element[1] : dataMin2

    dataMax2 = (Math.abs(element[1])) > (Math.abs(dataMax2)) ? element[1] : dataMax2


});

onMounted(() => {

    // 获取dom，断言HTMLElement类型，否则会报错
    const chartEle: HTMLElement = document.getElementById('chart') as HTMLElement;
    const chart = init(chartEle);
    const option = {
        title: {
            text: props.chartData,
            padding: [
                10,  // 上
                250, // 右
            ]

        },

        xAxis: {
            scale: true,

        },
        yAxis: {
            scale: true
        },
        series: [
            {
                type: 'effectScatter',
                symbolSize: 20,
                data: [
                    [dataMin1,dataMin2]

                ]

            },
            {
                type: 'scatter',
                // prettier-ignore
                data: dataChart
            }
        ]
    };
    option && chart.setOption(option);
    // window.addEventListener("resize", function () {
    //     chart.resize();
    // });
})


</script>

<template>
    <div id="chart"></div>

</template>

<style>
#app {
    font-family: Avenir, Helvetica, Arial, sans-serif;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    text-align: center;
    color: #2c3e50;
    margin-top: 60px;
}

#chart {
    width: 600px;
    height: 400px;
}
</style>
