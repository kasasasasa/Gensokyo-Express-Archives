import React from 'react';
import { Layout, Dropdown } from 'antd';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { connect } from 'react-redux';
import { getUser } from '../../util/auth'; // ✅ 新增统一安全获取登录信息

const { Header } = Layout;

// Redux 派发函数
const mapDispatchToProps = {
  changeCollapsed: () => ({
    type: 'change_collapsed',
  }),
};

// Redux 状态映射
const mapStateToProps = ({ CollApsedReducer: { isCollapsed } }) => ({
  isCollapsed,
});

function TopHeader({ isCollapsed, changeCollapsed }) {
  const navigate = useNavigate();
  const user = getUser(true, navigate); // ✅ 未登录则自动跳转 /news
  const roleName = user?.role?.roleName || '访客';
  const username = user?.username || '匿名用户';

  // 点击切换折叠状态
  const toggle = () => changeCollapsed();

  const items = [
    {
      key: '1',
      label: <span style={{ cursor: 'default' }}>{roleName}</span>,
    },
    { type: 'divider' },
    {
      key: '2',
      danger: true,
      label: (
        <span
          onClick={() => {
            localStorage.removeItem('token');
            navigate('/news'); // ✅ 退出后回到速报页
          }}
        >
          退出登录
        </span>
      ),
    },
  ];

  return (
    <Header
      style={{
        padding: '0 16px',
        background: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      {/* 折叠按钮 */}
      {isCollapsed ? (
        <MenuUnfoldOutlined
          onClick={toggle}
          style={{ cursor: 'pointer', fontSize: 18 }}
        />
      ) : (
        <MenuFoldOutlined
          onClick={toggle}
          style={{ cursor: 'pointer', fontSize: 18 }}
        />
      )}

      {/* 用户区域 */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span>
          欢迎 <span style={{ color: '#eb2f96' }}>{username}</span> 回来
        </span>
        <Dropdown menu={{ items }} trigger={['hover']} placement="bottomRight">
          <UserOutlined style={{ cursor: 'pointer', fontSize: 18 }} />
        </Dropdown>
      </div>
    </Header>
  );
}

export default connect(mapStateToProps, mapDispatchToProps)(TopHeader);
