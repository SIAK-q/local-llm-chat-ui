<script setup lang="ts">
import { onMounted, ref, toRaw } from 'vue';
import { EChartsOption, init } from 'echarts';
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
console.log(dataSetKey)
console.log(dataSetValue)
console.log(props.chartData)
console.log(props.chartType)
const e = dataSetKey.findIndex((e) => e === props.chartData)
const chartDataKey = (toRaw(dataSetValue[e]))[0]
const chartDataVal = (toRaw(dataSetValue[e]))[2]
const className = (toRaw(dataSetValue[e]))[1]
console.log(chartDataKey)
console.log(chartDataVal)
var class1 = 0;
var class2 = 0;
var class3 = 0;
var temp: any = [];

chartDataVal.forEach((element: any) => {
    console.log(element[1])
    if (element[1] === 0)
        class1++;
    else if (element[1] == 1)
        class2++;
    else
        class3++;
    temp.push(element[0])
});
if (props.chartType === 'classify') {
    onMounted(() => {
        // 获取dom，断言HTMLElement类型，否则会报错
        const chartEle: HTMLElement = document.getElementById('chart') as HTMLElement;
        const chart = init(chartEle);
        const option: EChartsOption = {
            title: {
                text: props.chartData,
                padding: [
                    10,  // 上
                    100, // 右
                    5,  // 下
                    120, // 左
                ]

            },
            tooltip: {
                trigger: 'item'
            },
            legend: {
                orient: 'vertical',
                left: 'left'
            },
            series: [
                {
                    name: 'Access From',
                    type: 'pie',
                    radius: '35%',
                    center: ['30%', '40%'],
                    data: [
                        { value: class1, name: className[0], itemStyle: { color: '#3fb1e3' } },
                        { value: class2, name: className[1], itemStyle: { color: '#96dee8' } },
                        { value: class3, name: className[2], itemStyle: { color: '#93b7e3' } },
                    ],
                    emphasis: {
                        itemStyle: {
                            shadowBlur: 10,
                            shadowOffsetX: 0,
                            shadowColor: 'rgba(0, 0, 0, 0.5)'
                        }
                    }
                }
            ]


        };
        option && chart.setOption(option);
        window.addEventListener("resize", function () {
            chart.resize();
            //myCharts是你的初始化echarts图表时取的名字
        });
    })
}
if (props.chartType === 'regress') {

    var max = Math.max.apply(null, temp[0]);
    var min = Math.min.apply(null, temp[0]);
    temp.forEach((element: any) => {
        var m1 = Math.max.apply(null, element);
        max = (m1 > max ? m1 : max)
        var m2 = Math.min.apply(null, element);
        min = (m2 < min ? m2 : min)

    });
    console.log(max)
    console.log(min)
    console.log(temp)
    var max = Math.max.apply(null, temp);
    console.log(max)
}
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
