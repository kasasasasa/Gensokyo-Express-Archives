import React, { useEffect, useState } from 'react';
import { Layout, Menu } from 'antd';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from '../../util/http';
import * as icons from '@ant-design/icons';
import './index.css';
import { connect } from 'react-redux';
import { getUser } from '../../util/auth'; // 安全获取用户信息工具

const { Sider } = Layout;
const iconMap = icons;

// ---------- 工具函数 ----------
function toItems(list) {
  return list.map(item => ({
    key: item.key,
    icon: item.icon ? React.createElement(iconMap[item.icon]) : null,
    label: item.title,
    children: item.children?.length ? toItems(item.children) : undefined,
  }));
}

const defaultIcon = {
  '/home': 'HomeOutlined',
  '/user-manage': 'UserOutlined',
  '/right-manage': 'SafetyOutlined',
  '/news-manage': 'FileTextOutlined',
  '/audit-manage': 'AuditOutlined',
  '/publish-manage': 'UploadOutlined',
};

function hasRight(menu, rights) {
  if (rights.includes(menu.key)) return true;
  if (menu.children?.some(child => hasRight(child, rights))) return true;
  return false;
}

function injectIcon(list, rights) {
  return list
    .filter(item => item.pagepermisson === 1 && hasRight(item, rights))
    .map(item => {
      const children = item.children?.length ? injectIcon(item.children, rights) : undefined;
      return {
        ...item,
        icon: item.icon || defaultIcon[item.key] || 'UserOutlined',
        children,
      };
    });
}

// ---------- 获取父级 key ----------
function getAncestorKeys(menuItems, targetKey) {
  let keys = [];
  for (const item of menuItems) {
    if (
      item.children?.some(
        child => child.key === targetKey || getAncestorKeys(item.children, targetKey).length
      )
    ) {
      keys.push(item.key);
      keys = keys.concat(getAncestorKeys(item.children, targetKey));
      break;
    }
  }
  return keys;
}

// ---------- 主组件 ----------
function SideMenu({ isCollapsed }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [items, setItems] = useState([]);
  const [openKeys, setOpenKeys] = useState([]);

  // 组件挂载时获取用户信息
  const user = getUser(true, navigate);
  const rights = user?.role?.rights || [];

  // 组件挂载时请求菜单数据（只请求一次）
  useEffect(() => {
    Promise.all([axios.get('/rights'), axios.get('/children')])
      .then(([res1, res2]) => {
        const rightsData = res1.data;
        const children = res2.data;

        const menuTree = rightsData.map(r => ({
          ...r,
          children: children.filter(c => c.rightId === r.id),
        }));

        const withIcon = injectIcon(menuTree, rights);
        setItems(toItems(withIcon));
      })
      .catch(err => console.error('菜单请求失败:', err));
  }, []); // ✅ 空依赖数组，避免无限请求

  // 自动展开当前路由所在父级
  useEffect(() => {
    if (!items.length) return;
    setOpenKeys(getAncestorKeys(items, location.pathname));
  }, [items, location.pathname]);

  const handleClick = e => navigate(e.key);
  const selectedKeys = [location.pathname];
  const onOpenChange = keys => setOpenKeys(keys);

  return (
    <Sider collapsed={isCollapsed}>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <div className="logo" style={{ height: 50, lineHeight: '50px', textAlign: 'center' }}>
          幻想乡速报档案
        </div>
        <div style={{ flex: 1, overflow: 'auto' }}>
          <Menu
            theme="dark"
            mode="inline"
            items={items}
            selectedKeys={selectedKeys}
            openKeys={openKeys}
            onOpenChange={onOpenChange}
            onClick={handleClick}
          />
        </div>
      </div>
    </Sider>
  );
}

// ---------- Redux 连接 ----------
const mapStateToProps = ({ CollApsedReducer: { isCollapsed } }) => ({
  isCollapsed,
});

export default connect(mapStateToProps)(SideMenu);
