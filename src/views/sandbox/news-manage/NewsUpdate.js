import React, { useState, useEffect } from 'react';
import { Button, Steps, Form, Input, Select, Space, Modal, message } from 'antd';
import axios from '../../../util/http';
import { useNavigate, useParams } from 'react-router-dom';
import { LeftOutlined } from '@ant-design/icons';
import NewsEditor from '../../../components/news-manage/NewsEditor';
import styles from './News.module.css';

const { Option } = Select;
const layout = { labelCol: { span: 4 }, wrapperCol: { span: 16 } };

export default function NewsUpdate() {
  const [current, setCurrent] = useState(0);
  const [categoryList, setCategoryList] = useState([]);
  const [content, setContent] = useState('');
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { id } = useParams(); // ✅ React Router v6 获取 URL 参数

  /* ---------- 加载分类列表 ---------- */
  useEffect(() => {
    axios
      .get('http://localhost:5000/categories')
      .then((res) => setCategoryList(res.data || []))
      .catch(() => message.error('获取速报分类失败，请检查后端服务'));
  }, []);

  /* ---------- 加载速报详情 ---------- */
  useEffect(() => {
    if (!id) return;
    axios
      .get(`http://localhost:5000/news/${id}?_expand=category&_expand=role`)
      .then((res) => {
        if (!res.data) {
          message.warning('未找到该速报记录');
          navigate(-1);
          return;
        }
        const { title, categoryId, content } = res.data;
        form.setFieldsValue({ title, categoryId });
        setContent(content || '');
      })
      .catch((err) => {
        console.error('加载速报失败：', err);
        message.error('加载速报失败，请检查接口或服务器。');
      });
  }, [id, form, navigate]);

  /* ---------- 校验富文本内容 ---------- */
  const isContentValid = (text) => {
    if (!text) return false;
    const plain = text.replace(/<[^>]+>/g, '').trim();
    return plain !== '';
  };

  /* ---------- 下一步 ---------- */
  const handleNext = async () => {
    if (current === 0) {
      try {
        await form.validateFields();
        setCurrent(1);
      } catch {
        message.warning('请完整填写基本信息');
      }
    } else if (current === 1) {
      if (!isContentValid(content)) {
        Modal.warning({ title: '提示', content: '速报正文不能为空！' });
        return;
      }
      setCurrent(2);
    }
  };

  const handlePrev = () => setCurrent((c) => c - 1);

  /* ---------- 更新速报 ---------- */
  const handleSubmit = async (auditState) => {
    try {
      const values = await form.validateFields();
      const { title, categoryId } = values;

      if (!isContentValid(content)) {
        Modal.warning({ title: '提示', content: '速报正文不能为空！' });
        return;
      }

      await axios.patch(`http://localhost:5000/news/${id}`, {
        title,
        categoryId,
        content,
        auditState, // 0 草稿，1 待审核
      });

      Modal.success({
        title: auditState ? '提交审核成功' : '草稿已保存',
        content: auditState
          ? '您的稿件已提交审核，请等待审核通过。'
          : '稿件已保存至草稿箱，可在“草稿箱”继续编辑。',
      });

      setTimeout(() => navigate(-1), 1000);
    } catch (err) {
      console.error('提交失败：', err);
      Modal.error({
        title: '操作失败',
        content: '提交失败，请检查网络或稍后再试。',
      });
    }
  };

  /* ---------- 渲染 ---------- */
  return (
    <div>
      <div className={styles.addtitle}>
        <LeftOutlined
          className={styles['back-btn']}
          onClick={() => navigate(-1)}   // 返回上一页
        />
        更新速报
      </div>

      <Steps
        current={current}
        items={[
          { title: '基本信息', description: '填写速报标题和分类' },
          { title: '速报内容', description: '编辑速报正文' },
          { title: '速报提交', description: '保存草稿或提交审核' },
        ]}
      />

      <div style={{ marginTop: 40 }}>
        {/* 步骤 1：基本信息 */}
        <div className={current === 0 ? '' : styles.active}>
          <Form {...layout} form={form} name="newsForm">
            <Form.Item
              label="速报标题"
              name="title"
              rules={[{ required: true, message: '请输入标题' }]}
            >
              <Input placeholder="请输入速报标题" allowClear />
            </Form.Item>

            <Form.Item
              label="速报分类"
              name="categoryId"
              rules={[{ required: true, message: '请选择分类' }]}
            >
              <Select placeholder="请选择分类" allowClear>
                {categoryList.map((item) => (
                  <Option value={item.id} key={item.id}>
                    {item.title}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Form>
        </div>

        {/* 步骤 2：正文 */}
        <div className={current === 1 ? '' : styles.active}>
          <NewsEditor value={content} onChange={setContent} />
        </div>

        {/* 步骤 3：提交 */}
        <div className={current === 2 ? '' : styles.active}>
          <div className={styles.addtitle} style={{ textAlign: 'center' }}>
            请确认速报信息无误后提交
          </div>
        </div>
      </div>

      {/* 按钮组 */}
      <div style={{ marginTop: 50 }}>
        {current < 2 && (
          <Button type="primary" onClick={handleNext}>
            下一步
          </Button>
        )}

        {current > 0 && (
          <Button style={{ marginLeft: 8 }} onClick={handlePrev}>
            上一步
          </Button>
        )}

        {current === 2 && (
          <Space>
            <Button type="primary" onClick={() => handleSubmit(0)}>
              保存到草稿箱
            </Button>
            <Button danger onClick={() => handleSubmit(1)}>
              提交审核
            </Button>
          </Space>
        )}
      </div>
    </div>
  );
}
