import { store, persistor } from './redux/store';
import IndexRouter from './router/IndexRouter';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { ConfigProvider } from 'antd';
import './App.css';

function App() {
  return (
    // 1. 全局主题
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#cb458fff', // 主按钮/主色统一改掉
        },
      }}
    >
      {/* 2. Redux */}
      <Provider store={store}>
        {/* 3. 持久化等待层 */}
        <PersistGate loading={null} persistor={persistor}>
          <IndexRouter />
        </PersistGate>
      </Provider>
    </ConfigProvider>
  );
}

export default App;