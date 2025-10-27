// src/util/http.js
import axios from 'axios'
import {store} from '../redux/store'

// 创建一个 axios 实例
const instance = axios.create({
  baseURL: 'http://localhost:5000',
  timeout: 5000,
})

// 请求拦截器
instance.interceptors.request.use(
  function (config) {
    // 显示 loading
    store.dispatch({
      type: 'change_loading',
      payload: true,
    })
    return config
  },
  function (error) {
    store.dispatch({
      type: 'change_loading',
      payload: false,
    })
    return Promise.reject(error)
  }
)

// 响应拦截器
instance.interceptors.response.use(
  function (response) {
    // 隐藏 loading
    store.dispatch({
      type: 'change_loading',
      payload: false,
    })
    return response
  },
  function (error) {
    // 隐藏 loading
    store.dispatch({
      type: 'change_loading',
      payload: false,
    })
    return Promise.reject(error)
  }
)

// ✅ 这里必须导出 axios 实例！
export default instance
