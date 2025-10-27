import axios from '../../util/http';
import { useEffect, useState } from 'react';
import { notification } from 'antd';
import { getUser } from '../../util/auth'; // ✅ 引入统一的登录信息函数
import { useNavigate } from 'react-router-dom';

function usePublish(type) {
  const navigate = useNavigate();
  const user = getUser(true, navigate); // ✅ 没登录自动跳 /news
  const username = user?.username || '匿名用户';

  const [dataSource, setDataSource] = useState([]);

  useEffect(() => {
    if (!username) return;
    axios
      .get(`/news?author=${username}&publishState=${type}&_expand=category`)
      .then((res) => {
        setDataSource(res.data);
      })
      .catch(() => {
        notification.error({
          message: '请求失败',
          description: '获取速报列表失败，请检查网络或登录状态。',
          placement: 'bottomRight',
        });
      });
  }, [username, type]);

  /* ---------- 发布 ---------- */
  const handlePublish = (id) => {
    setDataSource((prev) => prev.filter((item) => item.id !== id));
    axios
      .patch(`/news/${id}`, {
        publishState: 2,
        publishTime: Date.now(),
      })
      .then(() => {
        notification.info({
          message: '通知',
          description: '您可以到【发布管理 / 已发布】中查看您的速报。',
          placement: 'bottomRight',
        });
      });
  };

  /* ---------- 下线 ---------- */
  const handleSunset = (id) => {
    setDataSource((prev) => prev.filter((item) => item.id !== id));
    axios
      .patch(`/news/${id}`, { publishState: 3 })
      .then(() => {
        notification.info({
          message: '通知',
          description: '您可以到【发布管理 / 已下线】中查看您的速报。',
          placement: 'bottomRight',
        });
      });
  };

  /* ---------- 删除 ---------- */
  const handleDelete = (id) => {
    setDataSource((prev) => prev.filter((item) => item.id !== id));
    axios.delete(`/news/${id}`).then(() => {
      notification.info({
        message: '通知',
        description: '您已删除该速报。',
        placement: 'bottomRight',
      });
    });
  };

  return {
    dataSource,
    handlePublish,
    handleSunset,
    handleDelete,
  };
}

export default usePublish;
