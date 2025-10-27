// src/util/auth.js
export function getUser(redirectIfNoLogin = false, navigate = null) {
  const tokenStr = localStorage.getItem('token');
  let user = {
    username: '匿名用户',
    region: '幻想乡',
    roleId: 0,
    role: { rights: [] },
  };

  if (tokenStr) {
    try {
      const parsed = JSON.parse(tokenStr);
      if (parsed && typeof parsed === 'object') {
        user = parsed;
      } else {
        console.warn('⚠️ token 数据格式异常:', parsed);
      }
    } catch (e) {
      console.error('❌ token 解析失败:', e);
    }
  } else {
    console.warn('⚠️ 未检测到登录信息');
    if (redirectIfNoLogin && navigate) {
      // ✅ 未登录时跳转到 /news
      navigate('/news');
    }
  }

  return user;
}
