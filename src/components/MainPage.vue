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

            <el-slider v-model="slideValue" show-input :max=10.0 :step=1.00 @change="changeRatio"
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
              <el-dialog v-model="dialogTableVisible" >
                <el-input v-model="paramInput" @change="paramChange" ></el-input>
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
        <div class="running-res" style="margin-left: 100px;padding-left: ;">

          <el-input v-model="runningOutput" :autosize="{ minRows: 50, maxRows: 100 }" type="textarea" placeholder="结果："
            class="w-50 m-2" size="large" style="width:400px;">
            <img
              src="data:image/png;base64,/9j/4AAQSkZJRgABAQEAZABkAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAHgAoADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD3+iiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKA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wt9XjWO/i+ziRmwuzdG24bGKYXJDdAcZoA2LeeTXfDdtdW1zNYve28cySxBGePcA3AdWU9ccg1y2lT+IH1DxUkGt3mpW+nwfZrUzwQBmu9hdseXGuduY1wc8lq6zT9PnsHmjW6VrIJHHaW3lAfZ1VdpG7OWyRnnGOlVNF0CXRPDTabBfbr1/NkkvmhGXnkYs0hTP95umegAzQBh+DtT1A38dhr19rQ1SS0Ev2XUbe2SN8FQ7RNCozgkDBbIDDiuj1bxFomilYtV1iwsZJFLItzcJGWHqAxGao2Hh6/8A7eh1jWtWjvri2geC2jgtfIjjDlS7EF2LMdijrgenNb8igo2QDweooAwPAP8AyTvw1/2C7b/0UtdFXO+Af+Sd+Gv+wXbf+ilroqACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKa/wDq2+hp1Nf/AFbfQ0Ac/wCAf+Sd+Gv+wXbf+ilroq53wD/yTvw1/wBgu2/9FLXRUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABTX/1bfQ06mv/AKtvoaAOf8A/8k78Nf8AYLtv/RS10Vc74B/5J34a/wCwXbf+ilroqACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKa/+rb6GnU1/wDVt9DQBz/gH/knfhr/ALBdt/6KWuirnfAP/JO/DX/YLtv/AEUtdFQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFNf/Vt9DTqa/wDq2+hoA5/wD/yTvw1/2C7b/wBFLXRVzvgH/knfhr/sF23/AKKWuioAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigApr/6tvoadTX/1bfQ0Ac/4B/5J34a/7Bdt/wCilroq53wD/wAk78Nf9gu2/wDRS10VABRRRQAUUUUAFFFFABRRRQAUUUUAFcLqmpa/fX3iWXS9UWyh0JVWKDyEdbmXyRM3mFhkLhlX5SD1OTXdVymr+D7u9vtUk0/WjYW+rxrHfxfZxIzYXZujbcNjFMLkhugOM0AWNV1LU7/4fS6noKOupXNis9oiqrMHZQQMMMHr3rEt/FEuj6N4invbvWLjUdOsjdiz1aC3jYKA21lMChWVmGCcnGO3fpl0rUba2urex1SOCLZElijWocWqoACD8wLhsdyMdqz4/B73kup3Gv6gNQnv7I2DCGDyI44DkkKu5jklsklj0GMUAVdPutd0jxHo9hquq/2lHqttKzZgSPyJowrYTaBlCCww2SMDnmt7VvEWiaKVi1XWLCxkkUsi3NwkZYeoDEZrN0nwve22q2l/q2s/2k9hbtb2YFsIdgbbud/mO9yFAzwOvHNdHIoKNkA8HqKAMDwD/wAk78Nf9gu2/wDRS10Vc74B/wCSd+Gv+wXbf+ilroqACiiigCGG7t7nzfInjk8pzHJsYHYw6g+hpba6gvLdZ7aaOaF/uyRsGU9uoryjxDZXmpa7rEvhe0u0s418vVRE/li6cNllQEfexnJ78+vzejeGZtNn8O2UmkQmGxKYjjK7SuDgg++c5PesKdVyk42/4Poepi8BGhQjVUrt20093S9pa7vp5eehrUUUVueWFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAU1/8AVt9DTqa/+rb6GgDn/AP/ACTvw1/2C7b/ANFLXRVzvgH/AJJ34a/7Bdt/6KWuioAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACmv/AKtvoadTX/1bfQ0Ac/4B/wCSd+Gv+wXbf+ilroq53wD/AMk78Nf9gu2/9FLXRUAFFFFAAAB0HWgAAYAwKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACmv/AKtvoadTX/1bfQ0Ac/4B/wCSd+Gv+wXbf+ilroq53wD/AMk78Nf9gu2/9FLXRUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABTX/ANW30NOpr/6tvoaAOf8AAP8AyTvw1/2C7b/0UtdFXO+Af+Sd+Gv+wXbf+ilroqACiiigAooooAo6vqcej6VPqEsM00cK7mSFdzYzyce3U+1Zz+MdIMumRW0zXcmokeSluu4he7sOwGOc88H0NaOsTX8Gk3EmmWqXV4FxFE7BQSeOSfTrjviuK0Lwdq3hPV7W/tPs98bz93qKbVj8nJzujP8AdHp3x06YwqSmpJRWh6mEoYWdCUqsrSV7K9r6de1uj67ea9Dooorc8sKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACmv8A6tvoadTX/wBW30NAHP8AgH/knfhr/sF23/opa6Kud8A/8k78Nf8AYLtv/RS10VABRRRQAUUUUAFFFFABRRRQAUUUUAFcLqmpa/fX3iWXS9UWyh0JVWKDyEdbmXyRM3mFhkLhlX5SD1OTXdVymr+D7u9vtUk0/WjYW+rxrHfxfZxIzYXZujbcNjFMLkhugOM0Aa8Nxca54atrqxuTYy3lvHMkvliQxhgG6HgnBI5rnrHUNbW98SaZBqUmrCxs1aC7aCNXjumV8wnYoRiAEbpxuwc1r3Wiap/ZV/YabrQsUkhjhsGFqHNkqqFbHzDeTjjJGPeoNA8P6tomkSacNU0/yxEVt2t9PaNo5DnMjl5n8wknJzgk9TQBm+DtT1A38dhr19rQ1SS0Ev2XUbe2SN8FQ7RNCozgkDBbIDDiuj1bxFomilYtV1iwsZJFLItzcJGWHqAxGao2Hh6//t6HWNa1aO+uLaB4LaOC18iOMOVLsQXYsx2KOuB6c1vyKCjZAPB6igDA8A/8k78Nf9gu2/8ARS10Vc74B/5J34a/7Bdt/wCilroqACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiikd1RGd2CqoyWJwAKAForz3TvjB4d1Hxg+hoxSAkJBfM37uWTuvsPQ9/bjPoVdGIwlfDNKtFxurq/YSknsFFFFc4wooooAKKKKACiiigAooooAKKKKACiiigCvfXsGnWFxe3LFYII2kcgZwAMmsXwr4z07xalz9ijnie3I3pMoBwc4IwSOxreuIIrq3kt541khlUo6MMhlIwQazdD8M6T4cjmTS7UQ+cQZCWLFsdBkk8DJrNqfOrbdTKSqc6tbl6mtRRRWhqFNf8A1bfQ06mv/q2+hoA5/wAA/wDJO/DX/YLtv/RS10Vc74B/5J34a/7Bdt/6KWuioAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACmv8A6tvoadTX/wBW30NAHP8AgH/knfhr/sF23/opa6Kud8A/8k78Nf8AYLtv/RS10VABXJeLtc1HwvdWur+ZFNpHENxaHCybieHQnqfb2/EdbWTeeHbHUNdttVu/MmktkKwwu2YkbOd4X+97/T0rOopONo7nXgqlKnV5qyvGzurb+Xl69Cj4Ov8AVNZsZdYv5oRb3bbrW2iw3koOOWHUnuO2O3QdJWTo/h6y0K4vZLHzI4rpxIbfd+7jbHJRe2f8K1qdNNRSluTjJ051pSpK0emlreXy79dwoooqzmCiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAoopHdURndgqqMlicACgBaK8h1H466da+MEsre2E+iITHPeLneW/vIO6j8z29/WLS7t7+0iu7SZJreZQ8ciHIYHuK7cVl+JwsYyrRspbf138iYzUtiauZ8feHr/xR4RutM06+a1uHwwwcLMBn92x7A/0HbIrpqK56FaVGpGrDdO6G1dWPjax8K61qHiT/AIR+GxkGpBykkTjHl46sx7KOufy6ivrXw7plzo3h6x067vpL64t4gj3EnVz/AIDoM84HNXls7ZLuS7W3iW5kUI8wQB2UdAW6kDJ4qavXzjO55koRceVL8/8ALy+8zp0lAKKKK8M1CiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKa/8Aq2+hp1Nf/Vt9DQBz/gH/AJJ34a/7Bdt/6KWuirnfAP8AyTvw1/2C7b/0UtdFQAUUUUAFFFFABRRRQAUUUUAFFFFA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AooooAKqX13Z6XbTajdERxoqiSRYyzEZwBhQSeW6e9VdVh1+SWM6PfaZbxhfnF5ZyTEn2KypgfgahtrnUtItLq88TarpP2WNQRLBbPbrHzyWLyOD1Hp+NAF3SNXsdd0yLUdOmMtrKWCO0bIcqxVgVYAjBUjkdqvVw/wu1nTNQ8LfZbO/t7ieG5unljikDMivcyspIHQEcj1ruKACiiigAooooAKKKKAMKXxV4ft9cbT3vEW+LpbuwhcqHPKxtKF2Bvm4Utn5unNbteSX1zCnhrX/AAq5P/CQXesyvBbbT5kokuRJHKP9kIQS3QbCO1et0AFFFFABRRRQAUUUUAFY2meItF1bVry0sJi97bopnBt3Q7NzBcMygMMh+hPetmuAs/E+hS/F2+hj1eyaSTTLe0RBMpLTLPPujHP3hkZHvQB39FFFABRRRQAUUUUAFRXNxFaWs1zcOI4YUaSRz0VQMk/lUtQ3l3BYWU95dSiK3t42llkboiKMkn6AGgDL0rxHousX8kNlK32wRB2Sa2kgkaMHAYCRVLKCeoyOfetquA8K+INL8YeKBrY1SxMsdtJDp+nR3CNMkLMpeWUA5DNsT5f4QOeScd/QAUUUUAFFFFABRRRQAyWVIIXlkOERSzHGcAcnpWRpfiTRdW1F7e0kdb0xb9k9rJA7xg9R5iqWUFuoyBn3rVuLiK0tZbmd9kMKGR2xnCgZJ/KuA0u+t9S+JFnc2GtnxBB9muAzgIU04EoQA0YCndgLhst8vXrkA9EooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKAP/Z"
              alt="">
          </el-input>
          <!-- <img v-if="base64Code" src="'data:image/jpeg;base64,'+base64Code.value" style="width: 200px; hight: 200px"> -->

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
const vImg = 'data:image/png;base64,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",“code”:200,“uuid”:"652dcde303c843c3bed6a9baee7e46e9'
const paramInput = ref('')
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
      runningOutput.value.push(received_msg_data.content as never)
    }
    else if (received_msg.type === 'image') {
      // base64Code.value = received_msg_data.content
      // console.log(typeof (base64Code.value))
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
  dialogTableVisible.value=false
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
</style>
