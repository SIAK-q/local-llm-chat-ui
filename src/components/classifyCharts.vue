<script setup lang="ts">
import { onMounted, ref, toRaw } from 'vue';
import { EChartsOption, init } from 'echarts';
const props = defineProps({
    info1: {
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

if (props.chartType === 'classify') {
    const dataSet = props.info1
    const dataSetKey = Object.keys(dataSet)
    const dataSetValue = Object.values(dataSet)
    console.log(dataSetKey)
    console.log(dataSetValue)
    console.log(props.chartData)
    console.log(props.chartType)
    const e = dataSetKey.findIndex((e) => e === props.chartData)
    const chartDataKey = (toRaw(dataSetValue[e]))[1]
    const chartDataVal = (toRaw(dataSetValue[e]))[2]
    console.log(chartDataKey)
    console.log(chartDataKey)
    console.log(chartDataVal)
    var class1 = 0;
    var class2 = 0;
    var class3 = 0;
    var temp: any = [];

    chartDataVal.forEach((element: any) => {
        if (element[1] === 0)
            class1++;
        else if (element[1] == 1)
            class2++;
        else
            class3++;
        temp.push(element[0])
    });
    onMounted(() => {
        console.log(class1)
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
                        { value: class1, name: chartDataKey[0], itemStyle: { color: '#3fb1e3' } },
                        { value: class2, name: chartDataKey[1], itemStyle: { color: '#96dee8' } },
                        { value: class3, name: chartDataKey[2], itemStyle: { color: '#93b7e3' } },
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
        // window.addEventListener("resize", function () {
        //     chart.resize();
        // });
    })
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
