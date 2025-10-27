import React, { useState, useEffect } from 'react';

import { Layout, theme } from 'antd';
import TopHeader from '../../components/sandbox/TopHeader';
import SideMenu from '../../components/sandbox/SideMenu';
import NewsRouter from '../../components/sandbox/NewsRouter';

import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import nprogress from 'nprogress';


const { Content } = Layout;
const { useToken } = theme;

export default function NewsSandBox() {
  NProgress.start()
  useEffect(()=>{
    nprogress.done()
  })
  const [collapsed, setCollapsed] = useState(false);
  const { colorBgContainer, borderRadiusLG } = useToken().token;

  return (
    <Layout className="site-layout" style={{ height: '100vh' }}>
      <SideMenu collapsed={collapsed} />
      <Layout>
        <TopHeader collapsed={collapsed} setCollapsed={setCollapsed} />
        <Content
          style={{
            margin: '24px 16px',
            padding: 24,
            minHeight: 280,
            overflow:"auto",
            background: colorBgContainer,
            borderRadius: borderRadiusLG,
          }}
        >
          <NewsRouter></NewsRouter>
        </Content>
      </Layout>
    </Layout>
  );
}