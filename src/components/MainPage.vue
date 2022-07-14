<template>

  <div>
    <el-row>
      <!-- 数据集 -->

      <el-col :span="12">
        <div>

          <h2>数据集</h2>
          <!-- <el-icon><UploadFilled /></el-icon> -->
          <!-- <el-upload>Upload new dataset</el-upload></el-button> -->
          <div v-if="datasetList.length === 0">没有数据集</div>
          <el-radio-group v-model="datasetName">
            <el-radio v-for="(name, idx) in datasetList" :key="name" :label="name" @change="handleSelect">{{ name }}
            </el-radio>
          </el-radio-group>

          <el-drawer v-if="classifyDrawer" v-model="classifyDrawer" title="I am the title" :with-header="false"
            size="25%">
            <ClassifyCharts :info="details" :chartData="chartData" :chartType="chartType">
            </ClassifyCharts>

          </el-drawer>

          <el-drawer v-if="regressDrawer" v-model="regressDrawer" title="I am the title" :with-header="false"
            size="40%">
            <RegressCharts :info="details_2" :chartData="chartData" :chartType="chartType"></RegressCharts>
          </el-drawer>

        </div>

        <el-divider />

        <!-- 数据集切分器 -->
        <div>
          <h2>数据集切分器</h2>
          <div v-if="splitterList.length === 0">没有数据集切分器</div>
          <el-radio-group v-model="splitterName">
            <el-radio-button v-for="(name, idx) in splitterList" :key="name" :label="name">{{ name }}</el-radio-button>
          </el-radio-group>
          <div v-if="splitterName === '留出法'">

            <el-slider v-model="slideValue" show-input :max=1 :step=0.05 @change="changeRatio"
              style="margin-left: 10px; " />
            <span class="demonstration">训练集占比</span>
          </div>

          <div v-if="splitterName === 'K折交叉验证'">

            <el-slider v-model="slideValue" show-input :min=5.0 :max=50.0 :step=1.00 @change="changeRatio"
              style="margin-left: 10px; " />
            <span class="demonstration">K组</span>

          </div>
        </div>

        <el-divider />

        <!-- 模型 -->
        <div>
          <h2>模型</h2>
          <div v-if="modelList.length === 0">没有模型</div>
          <el-col style="margin-left: 150px;">
            <el-row>
              <el-select v-model="classify" placeholder="分类算法" :disabled="classDisable" @change="testDebugger"
                @focus="testClass" :clearable="true">
                <el-option v-for="item in classifySelect" :key="item" :label="item" :value="item" />
              </el-select>
            </el-row>
            <el-row>
              <el-select v-model="regress" placeholder="回归算法" :disabled="regressDisable" @change="testDebugger"
                :clearable="true">
                <el-option v-for=" item in regressSelect" :key="item" :label="item" :value="item" />
              </el-select>


            </el-row>
            <el-row>
              <el-select v-model="clustering" placeholder="聚类算法" :disabled="clusterDisable" @change="testDebugger"
                :clearable="true">
                <el-option v-for=" item in clusteringSelect" :key="item" :label="item" :value="item" />
              </el-select>
            </el-row>
            <el-row>
              <el-select v-model="param" placeholder="参数调整" @change="parameSelect" :clearable="true">
                <el-option v-for=" key in paramSelect" :key="key" :label="key" :value="key" />

              </el-select>
              <el-dialog v-model="dialogTableVisible">
                <el-input v-model="paramInput" @change="paramChange"></el-input>
              </el-dialog>
            </el-row>
          </el-col>
        </div>

        <el-divider />

        <!-- 结果判别器 -->
        <div>
          <h2>结果判别器</h2>
          <div v-if="judgerList.length === 0">没有结果判别器</div>
          <el-radio-group v-model="judgerName">
            <el-radio :key="judgerList[0]" :label="judgerList[0]" :disabled="classDisable">{{ judgerList[0] }}
            </el-radio>
            <el-radio :key="judgerList[1]" :label="judgerList[1]" :disabled="clusterDisable">{{ judgerList[1] }}
            </el-radio>
            <el-radio :key="judgerList[2]" :label="judgerList[2]" :disabled="regressDisable">{{ judgerList[2] }}
            </el-radio>
          </el-radio-group>
        </div>
      </el-col>

      <el-col :span="12">
        <h2>运行结果</h2>
        <div style="margin-right:350px;">
          <!-- <el-progress :percentage="100" status="success" :indeterminate="true" :duration="5" /> -->
          <el-button @click="clickButton" type="primary">运行</el-button>
        </div>
        <div style="margin-right:100px;">

        </div>
        <div>
          <el-col>
            <el-row class="picStyle">
              <el-input v-model="runningOutput" :autosize="{ minRows: 10, maxRows: 40 }" type="textarea"
                placeholder="结果：" class="w-50 m-2" size="large" style="width:400px;">

              </el-input>
            </el-row>
            <el-row class="picStyle">
              <resultPic v-if="resultPics" v-bind:info="base64Code" style="picStyle"></resultPic>
            </el-row>
          </el-col>
        </div>
      </el-col>
    </el-row>
  </div>

</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus'
import { reactive, ref, toRaw } from 'vue'
import type { UploadUserFile } from 'element-plus'
import * as echarts from 'echarts';
import dataTableVue from './dataTable.vue';
import Charts from './charts.vue';
import DataTable from './dataTable.vue';
import ClassifyCharts from './classifyCharts.vue';
import RegressCharts from './regressCharts.vue';
import resultPic from './resultPics.vue'
const base64Code = ref('')

const parentMsg = ref('父组件传递值是a')
let ws: WebSocket = new WebSocket('ws://localhost:8765')
const classifySelect = ref<any>([])
const regressSelect = ref<any>([])
const clusteringSelect = ref<any>([])
const received_msg_data = ref<any>([]);
const details = ref<any>([])
const details_2 = ref<any>([])
const chartsData: any = ([])
const chartType = ref('')
const judgerDisable = ref(true)
const resultPics = ref(false)
const paramInput = ref('')
const testResult = ref('')
ws.onopen = () => {
  ws.send(JSON.stringify({
    'type': 'overview',
    'params': {}
  }))
}

ws.onmessage = (evt) => {
  var received_msg = JSON.parse(evt.data);
  // console.log(received_msg.data);
  // console.log(received_msg.data.models)


  if (received_msg.status === 200) {
    //接收后端返回数据
    resultPics.value = false
    const received_msg_data = received_msg.data
    console.log(received_msg_data)
    if (received_msg.type === 'overview') {
      datasetList.value = received_msg_data.datasets
      splitterList.value = received_msg_data.splitters
      modelList.value = received_msg_data.models
      judgerList.value = received_msg_data.judgers
      details.value = received_msg_data.details
      details_2.value = received_msg_data.details_2
      params.value = received_msg_data.params
      chartsData.value = toRaw(details.value)

      for (var i = 0; i < 10; i++) {
        if (modelList.value[i] === "K-means聚类")
          clusteringSelect.value.push(modelList.value[i])
        else if (modelList.value[i] === "线性回归" || modelList.value[i] === "XGboost")
          regressSelect.value.push(modelList.value[i])
        else
          classifySelect.value.push(modelList.value[i])
      }
    }

    else if (received_msg.type === 'print') {
      // console.log(received_msg_data.content)
      runningOutput.value.push(received_msg_data.content)
      
    }
    else if (received_msg.type === 'image') {
      base64Code.value = 'data:image/png;base64,' + received_msg_data.content
      resultPics.value = true
    }



  }
  else {
    console.error(received_msg.data);
  }


}
const defaultParam = ref()
const tempParam = ref()
const datasetName = ref(null)
const datasetList = ref([])
const params = ref([])
const classifyDrawer = ref(false)
const regressDrawer = ref(false)
const splitterName = ref(null)
const splitterList = ref([])
const drawerContent = ref([])
const model = ref<any>([])
const paramSelect = ref<any>([])
const param = ref('')
const modelList = ref([])
const classify = ref('')
const regress = ref('')
const tempModelName = ref('')
const clustering = ref('')
const judgerName = ref(null)
const judgerList = ref([])
const classDisable = ref(false)
const classClear = ref(false)
const regressDisable = ref(false)
const regressClear = ref(false)
const clusterDisable = ref(false)
const clusterClear = ref(false)
const slideValue = ref(0.0)
const chartData = ref('')
const dialogTableVisible = ref(false)
const paramTitle = ref('')
const clickButton = () => {
  if (!datasetName.value || !splitterName.value || !model.value || !judgerName.value) {
    ElMessage.error('您的选项不完整')
    console.log(datasetName.value)
    console.log(splitterName.value)
    console.log(model.value)
    console.log(judgerName.value)
    return


  }
  runningOutput.value = []
  // console.log((Object.entries(toRaw(params.value)))[0])
  // model.value = (Object.entries(toRaw(params.value)))[0]
  console.log(toRaw(model.value))
  ws.send(JSON.stringify({
    'type': 'run',
    'params': {
      'datasetName': datasetName.value,
      'splitterName': splitterName.value,
      'model': toRaw(model.value),
      'judgerName': judgerName.value,
      'ratio': slideValue.value
    }
  }))
  console.log(toRaw(model.value))
  console.log(params)
}
interface RestaurantItem {
  value: string
  link: string
}

const restaurants = ref<RestaurantItem[]>([])
const createFilter = (queryString: string) => {
  return (restaurant: RestaurantItem) => {
    return (
      restaurant.value.toLowerCase().indexOf(queryString.toLowerCase()) === 0
    )
  }
}
const querySearch = (queryString: string, cb: any) => {
  const results = queryString
    ? restaurants.value.filter(createFilter(queryString))
    : restaurants.value
  // call callback function to return suggestions
  cb(results)
}
const testClass = () => {
  console.log(modelList.value)
  console.log(classifySelect)
}
const handleSelect = (item: any) => {


  drawerContent.value = item
  regressDisable.value = false
  classDisable.value = false
  clusterDisable.value = false
  if (item === datasetList.value[0] || item === datasetList.value[1] || item === datasetList.value[2]) {
    regressDisable.value = true
  }
  else {
    clusterDisable.value = true
    classDisable.value = true
  }
  chartData.value = item
  if (item === datasetList.value[0] || item === datasetList.value[1] || item === datasetList.value[2]) {
    chartType.value = 'classify'; classifyDrawer.value = true
    console.log(datasetList.value[2])
  }
  else {
    chartType.value = 'regress'
    regressDrawer.value = true;
  }
}
const runningOutput = ref([])
const testDebugger = (item: any) => {
  model.value.name = item;


  const e: any = Object.keys((toRaw(params.value))).findIndex((value) => value == item)
  console.log(Object.values((toRaw(params.value)))[e])
  tempModelName.value = item
  console.log(tempModelName.value)
  paramSelect.value = Object.keys(Object.values((toRaw(params.value)))[e])
  model.value = Object.entries((toRaw(params.value)))[e]
}
const changeRatio = (item: any) => {
  slideValue.value = item
  var temp = slideValue.value.toString(10)
  var t = parseFloat(temp)
  slideValue.value = t

}

const parameSelect = (item: any) => {

  console.log(item)
  const arr = Object.keys((toRaw(params.value)))
  const e: any = arr.findIndex((value) => value === tempModelName.value)

  const p = Object.values((toRaw(params.value)))[e]
  for (let i in p) {
    if (i === item)
      paramInput.value = p[i]
  }
  model.value = Object.entries((toRaw(params.value)))[e]

  tempParam.value = item
  defaultParam.value = paramInput.value
  console.log(paramInput.value)
  console.log(defaultParam.value)
  console.log(typeof (paramInput.value))
  dialogTableVisible.value = true

}
const paramChange = (item: any) => {
  paramInput.value = item
  const e1 = typeof (paramInput.value)
  const e2 = typeof (defaultParam.value)
  if (e1 == 'string' && e2 == 'number') {
    paramInput.value = Number(paramInput.value)
  }
  Object.defineProperty(toRaw(model.value[1]), tempParam.value, {
    value: paramInput.value,
    writable: true
  });
  console.log(toRaw(model.value))
  dialogTableVisible.value = false
}

</script>

<style scoped>
.running-res {
  text-align: left;
  width: 80%;
  font-size: large;

}

.el-button {
  margin-bottom: 10px;
}

.el-select {
  margin-bottom: 10px;
}

.picStyle {
  display: flex;
  position: relative;
  box-sizing: border-box;
  flex-direction: column-reverse;
  align-content: center;
}
</style>
