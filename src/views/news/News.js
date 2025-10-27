import React, { useEffect, useState } from 'react';
import axios from '../../util/http';
import _ from 'lodash';
import { Typography, Card, Col, Row, List } from 'antd';
import { Link } from 'react-router-dom'; // ✅ 用 Link 替代 a 标签
import './News.css';

const { Title } = Typography;

export default function News() {
  const [list, setList] = useState([]);

  useEffect(() => {
    axios.get("/news?publishState=2&_expand=category").then(res => {
      // 按分类分组：{ '国际': [...], '体育': [...] }
      const grouped = _.groupBy(res.data, item => item.category.title);
      setList(Object.entries(grouped)); // [['国际', [...]], ['体育', [...]]]
    });
  }, []);

  return (
    <div className="header-wrapper">
      {/* 顶部标题 */}
      <div className="header-row">
        <Title level={3} style={{ margin: 0 }}>
          幻想乡大速报
        </Title>
        <span className="category">查看速报</span>
        <span>
          <a
            href="#/login"
            style={{ color: '#eb2f96', textDecoration: 'none' }}
          >登录</a></span>
      </div>

      {/* 分类卡片布局 */}
      <Row gutter={[16, 16]}>
        {list.map(([category, newsArray]) => (
          <Col span={8} key={category}>
            <Card title={category} hoverable>
              <List
                size="small"
                dataSource={newsArray}
                pagination={{ pageSize: 2 }}
                renderItem={data => (
                  <List.Item>
                    {/* ✅ 使用 Link 实现无刷新跳转 */}
                    <Link to={`/detail/${data.id}`} style={{ color: '#eb2f96' }}>
                      {data.title}
                    </Link>
                  </List.Item>
                )}
              />
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
}
