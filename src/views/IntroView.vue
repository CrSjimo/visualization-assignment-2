<template>
  <main class="page intro-page">
    <section class="intro-hero">
      <p class="eyebrow">Visualization Assignment II</p>
      <h1>泰坦尼克号乘客生还模式可视化</h1>
      <p>
        本作业实现了一个基于 Titanic Dataset 的交互式静态网页，用 D3 绘制核心图表，
        用 Vue + Vuetify 组织页面、筛选控件和说明信息，最终可以通过 GitHub Pages
        以静态站点方式部署。
      </p>
    </section>

    <section class="info-grid">
      <article class="panel info-block">
        <h2>项目来源</h2>
        <p>
          本项目依据《作业2-2026.pdf》中“Implementation of Existing Visualization
          Design”的要求完成。题目允许选取经典 Titanic Dataset 探索“什么样的人存活率更高”
          等问题，因此本实现采用“生还率分析仪表盘”的形式，参考常见的 Titanic
          数据探索视图：按乘客群体切分总体生还率，并通过年龄、票价和舱位等变量寻找模式。
        </p>
        <p>
          可视化不直接调用 Observable Plot 等封装式绘图库，而是使用 D3 完成比例尺、坐标轴、
          柱形图、堆叠直方图和散点图绘制；交互部分由 Vue 的响应式状态统一驱动。
        </p>
      </article>

      <article class="panel info-block">
        <h2>数据介绍</h2>
        <p>
          数据文件为本地下载的 <code>Titanic-Dataset.csv</code>，共 891 条乘客记录。
          字段包含 PassengerId、Survived、Pclass、Name、Sex、Age、SibSp、Parch、Ticket、
          Fare、Cabin、Embarked 等。网页加载时从 <code>public/data/Titanic-Dataset.csv</code>
          读取，并在浏览器端完成解析和统计。
        </p>
        <p>
          本作业重点使用 Survived、Pclass、Sex、Age、Fare、Embarked 六类字段。Age
          存在部分缺失值，年龄相关图表只统计有年龄记录的乘客；总体指标和分组生还率仍保留所有乘客。
        </p>
      </article>

      <article class="panel info-block">
        <h2>实现的视图</h2>
        <ul>
          <li>总览指标：乘客数、生还率、平均年龄、平均票价。</li>
          <li>分组柱形图：按性别和舱位比较生还率。</li>
          <li>年龄分布图：按年龄段展示生还与遇难人数的堆叠分布。</li>
          <li>票价与年龄散点图：观察价格、年龄、舱位和生还结果之间的关系。</li>
          <li>筛选控件：按性别、舱位、登船港口和年龄范围过滤所有视图。</li>
        </ul>
      </article>

      <article class="panel info-block">
        <h2>部署说明</h2>
        <p>
          本项目使用 Vite 构建，路由采用 hash 模式，避免 GitHub Pages 静态部署刷新时出现
          404。仓库包含 GitHub Actions 工作流，会在推送到主分支时执行 <code>npm ci</code>
          和 <code>npm run build</code>，并将 <code>dist</code> 发布到 Pages。
        </p>
        <p>配置的公开域名为 <strong>visualization-assignment-2.sjimo.dev</strong>。</p>
      </article>
    </section>
  </main>
</template>

<style scoped>
.intro-page {
  display: grid;
  gap: 22px;
}

.intro-hero {
  min-height: 270px;
  display: grid;
  align-content: end;
  gap: 18px;
  color: #fff;
  padding: 42px;
  border-radius: 8px;
  background:
    linear-gradient(90deg, rgba(13, 31, 39, 0.94), rgba(18, 65, 83, 0.72)),
    url('../assets/hero.png') center/cover;
}

.eyebrow {
  margin: 0;
  color: #f0b429;
  font-weight: 800;
  letter-spacing: 0;
}

h1 {
  max-width: 780px;
  margin: 0;
  font-size: 42px;
  line-height: 1.12;
  letter-spacing: 0;
}

.intro-hero p:last-child {
  max-width: 760px;
  margin: 0;
  color: #e8f0ee;
  font-size: 17px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.info-block {
  padding: 28px;
}

.info-block h2 {
  margin: 0 0 14px;
  font-size: 22px;
}

.info-block p,
.info-block li {
  color: #4d5f64;
  line-height: 1.85;
}

.info-block p {
  margin: 0 0 12px;
}

.info-block ul {
  margin: 0;
  padding-left: 20px;
}

code {
  padding: 2px 6px;
  border-radius: 5px;
  color: #15313b;
  background: #edf2ef;
}

@media (max-width: 820px) {
  .info-grid {
    grid-template-columns: 1fr;
  }

  .intro-hero {
    padding: 28px;
  }

  h1 {
    font-size: 32px;
  }
}
</style>
