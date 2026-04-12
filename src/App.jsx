import './index.css'
import { useMemo, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import recipes from './data/recipes.json'

function HomePage({ onEnter }) {
  return (
    <div className="home-page">
      <div className="overlay">
        <h1 className="title">How To Cook</h1>
        <img
          className="food-image"
          src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80"
          alt="food"
        />
        <button className="enter-button" onClick={onEnter}>
          进入
        </button>
      </div>
    </div>
  )
}

function RecipeDetail({ recipe, onBack }) {
  return (
    <div className="recipes-layout">
      <header className="topbar">
        <div className="brand">How To Cook</div>
        <nav className="nav-links">
          <button className="nav-button" onClick={onBack}>
            返回列表
          </button>
        </nav>
      </header>

      <main className="content-wrap">
        <article className="detail-card">
          <div className="detail-top">
            <span className="recipe-tag">{recipe.category || '其他'}</span>
            <h1>{recipe.title || '未命名菜谱'}</h1>
            <p className="detail-desc">{recipe.desc || '暂无简介'}</p>
          </div>

          <div className="markdown-body">
            <ReactMarkdown>{recipe.content || ''}</ReactMarkdown>
          </div>
        </article>
      </main>
    </div>
  )
}

function RecipesPage({ onOpenRecipe, onGoHome }) {
  const [keyword, setKeyword] = useState('')
  const [activeCategory, setActiveCategory] = useState('全部')

  const safeRecipes = Array.isArray(recipes) ? recipes : []

  const categories = useMemo(() => {
    const set = new Set(
      safeRecipes.map((item) => item.category).filter(Boolean)
    )
    return ['全部', ...Array.from(set)]
  }, [safeRecipes])

  const filteredRecipes = useMemo(() => {
    return safeRecipes.filter((item) => {
      const title = item.title || ''
      const desc = item.desc || ''
      const content = item.content || ''
      const category = item.category || '其他'

      const matchCategory =
        activeCategory === '全部' || category === activeCategory

      const matchKeyword =
        title.includes(keyword) ||
        desc.includes(keyword) ||
        content.includes(keyword)

      return matchCategory && matchKeyword
    })
  }, [keyword, activeCategory, safeRecipes])

  return (
    <div className="recipes-layout">
      <header className="topbar">
        <div className="brand">How To Cook</div>
        <nav className="nav-links">
          <button className="nav-button" onClick={onGoHome}>
            返回首页
          </button>
          <a href="#categories">分类</a>
          <a href="#recipes">菜谱</a>
          <a href="#about">关于</a>
        </nav>
      </header>

      <main className="content-wrap">
        <section className="hero-panel">
          <div className="hero-text">
            <h1>Find the dish you want to cook.</h1>
            <p className="hero-desc">
              这里是接入 HowToCook 仓库里的真实 Markdown 菜谱数据。
            </p>
          </div>

          <div className="search-box">
            <input
              type="text"
              placeholder="搜索菜谱，例如：番茄炒蛋"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>
        </section>

        <section className="category-section" id="categories">
          <div className="section-head">
            <h2>分类</h2>
          </div>

          <div className="category-grid">
            {categories.map((item) => (
              <button
                key={item}
                className={`category-card ${
                  activeCategory === item ? 'active' : ''
                }`}
                onClick={() => setActiveCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </section>

        <section className="recipes-section" id="recipes">
          <div className="section-head">
            <h2>菜谱</h2>
            <span className="recipe-count">共 {filteredRecipes.length} 项</span>
          </div>

          <div className="recipe-grid">
            {filteredRecipes.map((item) => (
              <article
                className="recipe-card clickable"
                key={item.id || item.title}
                onClick={() => onOpenRecipe(item)}
              >
                <div className="recipe-tag">{item.category || '其他'}</div>
                <h3>{item.title || '未命名菜谱'}</h3>
                <p>{item.desc || '暂无简介'}</p>
              </article>
            ))}
          </div>

          {filteredRecipes.length === 0 && (
            <div className="empty-state">没有找到符合条件的菜谱。</div>
          )}
        </section>

        <section className="about-section" id="about">
          <h2>About</h2>
          <p>本站内容基于 HowToCook 开源菜谱整理展示。</p>
        </section>
      </main>
    </div>
  )
}

function App() {
  const [entered, setEntered] = useState(false)
  const [selectedRecipe, setSelectedRecipe] = useState(null)

  if (!entered) {
    return <HomePage onEnter={() => setEntered(true)} />
  }

  if (selectedRecipe) {
    return (
      <RecipeDetail
        recipe={selectedRecipe}
        onBack={() => setSelectedRecipe(null)}
      />
    )
  }

  return (
    <RecipesPage
      onOpenRecipe={(recipe) => setSelectedRecipe(recipe)}
      onGoHome={() => setEntered(false)}
    />
  )
}

export default App