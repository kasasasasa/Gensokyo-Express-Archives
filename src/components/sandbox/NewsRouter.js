import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import axios from '../../util/http';
import { Spin } from 'antd';
import { connect } from 'react-redux';
import { getUser } from '../../util/auth'; // ✅ 引入安全的登录信息工具

// 视图组件
import Home from '../../views/sandbox/home/home';
import RoleList from '../../views/sandbox/right-manage/RoleList';
import RightList from '../../views/sandbox/right-manage/RightList';
import NoPermission from '../../views/sandbox/nopermission/NoPermission';
import UserList from '../../views/sandbox/user-manage/UserList';
import NewsAdd from '../../views/sandbox/news-manage/NewsAdd';
import NewsDraft from '../../views/sandbox/news-manage/NewsDraft';
import NewsCategory from '../../views/sandbox/news-manage/NewsCategory';
import Audit from '../../views/sandbox/audit-manage/Audit';
import AuditList from '../../views/sandbox/audit-manage/AuditList';
import NewsPreview from '../../views/sandbox/news-manage/NewsPreview';
import NewsUpdate from '../../views/sandbox/news-manage/NewsUpdate';
import Unpublished from '../../views/sandbox/publish-manage/Unpublished';
import Published from '../../views/sandbox/publish-manage/Published';
import Sunset from '../../views/sandbox/publish-manage/Sunset';

// 本地路由映射
const LocalRouterMap = {
  "/home": Home,
  "/user-manage/list": UserList,
  "/right-manage/role/list": RoleList,
  "/right-manage/right/list": RightList,
  "/news-manage/add": NewsAdd,
  "/news-manage/draft": NewsDraft,
  "/news-manage/category": NewsCategory,
  "/news-manage/preview/:id": NewsPreview,
  "/news-manage/update/:id": NewsUpdate,
  "/audit-manage/audit": Audit,
  "/audit-manage/list": AuditList,
  "/publish-manage/unpublished": Unpublished,
  "/publish-manage/published": Published,
  "/publish-manage/sunset": Sunset,
};

// 递归扁平化路由
function flattenRoutes(list) {
  let routes = [];
  list.forEach(item => {
    if (item.pagepermisson === 1 || item.routepermisson === 1) {
      routes.push(item);
    }
    if (item.children?.length) {
      routes = routes.concat(flattenRoutes(item.children));
    }
  });
  return routes;
}

function NewsRouter(props) {
  const navigate = useNavigate();
  const user = getUser(true, navigate); // ✅ 自动重定向未登录用户
  const rights = user?.role?.rights || [];

  const [backRouteList, setBackRouteList] = useState([]);

  useEffect(() => {
    Promise.all([axios.get('/rights'), axios.get('/children')])
      .then(([resRights, resChildren]) => {
        const rightsData = resRights.data;
        const childrenData = resChildren.data;

        // 拼接父子菜单
        const menuTree = rightsData.map(r => ({
          ...r,
          children: childrenData.filter(c => c.rightId === r.id),
        }));

        // 扁平化所有路由
        setBackRouteList(flattenRoutes(menuTree));
      })
      .catch(err => console.error('加载权限路由失败：', err));
  }, []);

  // 检查是否存在本地组件映射 & 页面权限
  const checkRouter = (item) =>
    LocalRouterMap[item.key] && (item.pagepermisson === 1 || item.routepermisson === 1);

  // 检查用户是否有访问权限
  const checkUserPermission = (item) => rights.includes(item.key);

  return (
    <Spin size="large" spinning={props.isLoading}>
      <Routes>
        {backRouteList.map(item => {
          const Component = LocalRouterMap[item.key];
          if (Component && checkRouter(item) && checkUserPermission(item)) {
            return <Route key={item.key} path={item.key} element={<Component />} />;
          }
          return null;
        })}
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="*" element={<NoPermission />} />
      </Routes>
    </Spin>
  );
}

const mapStateToProps = ({ LoadingReducer: { isLoading } }) => ({
  isLoading,
});

export default connect(mapStateToProps)(NewsRouter);
