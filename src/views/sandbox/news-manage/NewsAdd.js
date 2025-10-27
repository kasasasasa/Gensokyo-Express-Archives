import React, { useState, useEffect } from 'react';
import { Button, Steps, Form, Input, Select, Space, Modal, message } from 'antd';
import axios from '../../../util/http';
import css from './News.module.css';
import NewsEditor from '../../../components/news-manage/NewsEditor';
import { getUser } from '../../../util/auth'; // ✅ 引入统一的登录信息工具
import { useNavigate } from 'react-router-dom'; // ✅ 方便跳转未登录时重定向

const { Option } = Select;
const layout = { labelCol: { span: 4 }, wrapperCol: { span: 16 } };

export default function NewsAdd() {
  const [current, setCurrent] = useState(0);
  const [categoryList, setCategoryList] = useState([]);
  const [content, setContent] = useState('');
  const [form] = Form.useForm();
  const navigate = useNavigate();

  /* ---------- 获取当前登录用户 ---------- */
  const user = getUser(true, navigate); // ✅ 没登录自动跳 /news
  const username = user?.username || '匿名用户';
  const region = user?.region || '幻想乡';
  const roleId = user?.roleId ?? 0;

  /* ---------- 生命周期：加载分类 ---------- */
  useEffect(() => {
    axios
      .get('http://localhost:5000/categories')
      .then((res) => setCategoryList(res.data || []))
      .catch(() => message.error('获取速报分类失败，请检查后端服务'));
  }, []);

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

  /* ---------- 提交函数（草稿 / 审核） ---------- */
  const handleSubmit = async (auditState) => {
    try {
      const values = await form.validateFields();
      const { title, categoryId } = values;
      const { data } = await axios.get('http://localhost:5000/news');
      const lastId = data.length ? data[data.length - 1].id : 0;
      const newId = Number(lastId) + 1;

      if (!isContentValid(content)) {
        Modal.warning({ title: '提示', content: '速报正文不能为空！' });
        return;
      }

      const payload = {
        id: newId,
        title,
        categoryId,
        content,
        region,
        author: username,
        roleId,
        auditState, // 0 草稿，1 待审核
        publishState: 0, // 0 未发布
        createTime: Date.now(),
        star: 0,
        view: 0,
      };

      await axios.post('http://localhost:5000/news', payload);

      Modal.success({
        title: auditState ? '提交审核成功' : '草稿已保存',
        content: auditState
          ? '您的稿件已提交审核，请等待审核通过。'
          : '稿件已保存至草稿箱，可在“草稿箱”继续编辑。',
      });

      form.resetFields();
      setContent('');
      setCurrent(0);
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
      <div className={css.addtitle}>📰 撰写速报</div>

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
        <div className={current === 0 ? '' : css.active}>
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
        {current === 1 && <NewsEditor value={content} onChange={setContent} />}

        {/* 步骤 3：提交 */}
        <div className={current === 2 ? '' : css.active}>
          <div className={css.addtitle} style={{ textAlign: 'center' }}>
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
