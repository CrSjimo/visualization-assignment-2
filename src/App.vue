<template>
  <v-app>
    <v-layout>
      <v-app-bar class="topbar" flat height="72">
        <v-container class="nav-wrap">
          <RouterLink class="brand" to="/dashboard">
            <span class="brand-mark">T</span>
            <span>泰坦尼克号生还可视化</span>
          </RouterLink>
          <nav class="nav-links">
            <RouterLink to="/dashboard">可视化分析</RouterLink>
            <RouterLink to="/intro">项目与数据介绍</RouterLink>
            <a
              class="github-link"
              href="https://github.com/CrSjimo/visualization-assignment-2"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="打开 GitHub 仓库"
            >
              <v-icon size="18">mdi-github</v-icon>
              <span>GitHub</span>
            </a>
          </nav>
        </v-container>
      </v-app-bar>

      <v-main>
        <RouterView />
      </v-main>
    </v-layout>
  </v-app>
</template>
