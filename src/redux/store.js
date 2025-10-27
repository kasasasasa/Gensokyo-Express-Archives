import { createStore, combineReducers } from "redux";
import { CollApsedReducer } from "./reducers/CollapsedReducer";
import { LoadingReducer } from "./reducers/LoadingReducer";

import { persistStore, persistReducer } from "redux-persist";
import storage from "redux-persist/lib/storage";

// redux-persist 配置
const persistConfig = {
  key: "kerwin",
  storage,
  blacklist: ["LoadingReducer"], // 不持久化的 reducer
};

// 合并 reducer
const rootReducer = combineReducers({
  CollApsedReducer,
  LoadingReducer,
});

// 持久化 reducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

// 创建 store
export const store = createStore(persistedReducer);

// 创建 persistor
export const persistor = persistStore(store);

// ✅ 命名导出正确匹配 App.js
// ✅ 不需要默认导出
