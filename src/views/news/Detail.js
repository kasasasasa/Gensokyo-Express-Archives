import React, { useEffect, useState } from 'react';
import { Breadcrumb, Typography, Divider } from 'antd';
import axios from '../../util/http';
import moment from 'moment';
import { useParams, useNavigate } from 'react-router-dom'; // ✅ 新增这一行
import './News.css'
import { LeftOutlined, HeartTwoTone } from '@ant-design/icons';

const { Title } = Typography;

export default function Detail(props) {
  const navigate = useNavigate();
  const { id } = useParams(); // ✅ 从路由中获取参数
  const [newsInfo, setNewsInfo] = useState(null);

  // 获取速报详情
useEffect(() => {
    const fetchNewsInfo = async () => {
      try {
        // 1️⃣ 先获取当前速报详情
        const res = await axios.get(`/news/${id}?_expand=category&_expand=role`);

        // 2️⃣ view + 1（前端立即显示）
        const newData = {
          ...res.data,
          view: res.data.view + 1,
        };
        setNewsInfo(newData);

        // 3️⃣ 再更新回 json-server
        await axios.patch(`/news/${id}`, {
          view: res.data.view + 1,
        });

      } catch (error) {
        console.error('获取速报详情失败:', error);
      }
    };

    fetchNewsInfo();
  }, [id]);

  const handleStar=()=>{
    setNewsInfo({
        ...newsInfo,
        star:newsInfo.star + 1
    })
    axios.patch(`/news/${id}`, {
        star: newsInfo.star + 1
    })
  }
  return (
    <div className="news-preview-container">
      {newsInfo && (
        <div>
          <Breadcrumb className="breadcrumb"/>
          {/* 顶部操作栏 —— 保持你原来的 justify-between 不变 */}
          <div className="header-row">
            {/* 返回箭头 */}
            <LeftOutlined
              className="back-btn"
              onClick={() => navigate(-1)}   // 返回上一页
            />
            <Title level={3} style={{ margin: 0 }}>
              {newsInfo.title}
            </Title>
            <span className="category">{newsInfo.category?.title || '-'}</span>
            <HeartTwoTone twoToneColor="#eb2f96" onClick={()=>handleStar()}/>
          </div>

          <Divider className="divider" />

          {/* 三行信息：3×3 对齐 */}
          <div className="info-group">
            {/* 第一行 */}
            <div className="info-row">
              <div className="info-cell">
                <span className="label">创建者:</span>
                {newsInfo.author}
              </div>
              <div className="info-cell">
                <span className="label">发布时间:</span>
                {newsInfo.publishTime
                  ? moment(newsInfo.publishTime).format('YYYY/MM/DD HH:mm:ss')
                  : '-'}
              </div>
              <div className="info-cell">
                <span className="label">区域:</span>
                {newsInfo.region}
              </div>
            </div>

            {/* 第二行 */}
            <div className="info-row">
              <div className="info-cell">
                <span className="label">访问数量:</span>
                {newsInfo.view}
              </div>
              <div className="info-cell">
                <span className="styles.label">点赞数量:</span>
                {newsInfo.star}
              </div>
              <div className="info-cell">
                <span className="label">评论数量:</span>0
              </div>
            </div>
          </div>

          <Divider className="divider" />

          <div
            className="news-content"
            dangerouslySetInnerHTML={{ __html: newsInfo.content }}
          ></div>
        </div>
      )}
    </div>
  );
}
