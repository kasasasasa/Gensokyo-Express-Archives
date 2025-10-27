import React, { useEffect, useState } from 'react';
import { Breadcrumb, Typography, Divider } from 'antd';
import axios from '../../../util/http';
import moment from 'moment';
import { useParams, useNavigate } from 'react-router-dom'; // ✅ 新增这一行
import styles from './News.module.css'; // ✅ 改成 styles，使用 CSS Modules
import { LeftOutlined } from '@ant-design/icons';

const { Title } = Typography;

export default function NewsPreview() {
  const navigate = useNavigate();
  const { id } = useParams(); // ✅ 从路由中获取参数
  const [newsInfo, setNewsInfo] = useState(null);

  // 获取速报详情
  useEffect(() => {
    const fetchNewsInfo = async () => {
      try {
        const response = await axios.get(`/news/${id}?_expand=category&_expand=role`);
        setNewsInfo(response.data);
      } catch (error) {
        console.error('Error fetching news info:', error);
      }
    };
    fetchNewsInfo();
  }, [id]);

  const auditList = ["未审核", "审核中", "已通过", "未通过"];
  const publishList = ["未发布", "待发布", "已上线", "已下线"];
  const colorList = ["black","orange","green","red"]

  return (
    <div className={styles['news-preview-container']}>
      {newsInfo && (
        <div>
          <Breadcrumb className={styles.breadcrumb} />
          {/* 顶部操作栏 —— 保持你原来的 justify-between 不变 */}
          <div className={styles['header-row']}>
            {/* 返回箭头 */}
            <LeftOutlined
              className={styles['back-btn']}
              onClick={() => navigate(-1)}   // 返回上一页
            />
            <Title level={3} style={{ margin: 0 }}>
              {newsInfo.title}
            </Title>
            <span className={styles.category}>{newsInfo.category?.title || '-'}</span>
          </div>

          <Divider className={styles.divider} />

          {/* 三行信息：3×3 对齐 */}
          <div className={styles['info-group']}>
            {/* 第一行 */}
            <div className={styles['info-row']}>
              <div className={styles['info-cell']}>
                <span className={styles.label}>创建者:</span>
                {newsInfo.author}
              </div>
              <div className={styles['info-cell']}>
                <span className={styles.label}>创建时间:</span>
                {moment(newsInfo.createTime).format('YYYY/MM/DD HH:mm:ss')}
              </div>
              <div className={styles['info-cell']}>
                <span className={styles.label}>发布时间:</span>
                {newsInfo.publishTime
                  ? moment(newsInfo.publishTime).format('YYYY/MM/DD HH:mm:ss')
                  : '-'}
              </div>
            </div>

            {/* 第二行 */}
            <div className={styles['info-row']}>
              <div className={styles['info-cell']}>
                <span className={styles.label}>区域:</span>
                {newsInfo.region}
              </div>
              <div className={styles['info-cell']}>
                <span className={styles.label}>审核状态:</span>
                <span style={{color:colorList[newsInfo.auditState]}}>{auditList[newsInfo.auditState]}</span>
              </div>
              <div className={styles['info-cell']}>
                <span className={styles.label}>发布状态:</span>
                <span style={{color:colorList[newsInfo.auditState]}}>{publishList[newsInfo.publishState]}</span>
              </div>
            </div>

            {/* 第三行 */}
            <div className={styles['info-row']}>
              <div className={styles['info-cell']}>
                <span className={styles.label}>访问数量:</span>
                {newsInfo.view}
              </div>
              <div className={styles['info-cell']}>
                <span className={styles.label}>点赞数量:</span>
                {newsInfo.star}
              </div>
              <div className={styles['info-cell']}>
                <span className={styles.label}>评论数量:</span>0
              </div>
            </div>
          </div>

          <Divider className={styles.divider} />

          <div
            className={styles['news-content']}
            dangerouslySetInnerHTML={{ __html: newsInfo.content }}
          ></div>
        </div>
      )}
    </div>
  );
}
