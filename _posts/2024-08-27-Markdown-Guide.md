---
layout:     post
title:      Markdown基本要素
subtitle:   markdown速查
date:       2024-08-27
author:     wangfan
header-img: img/VanGogh/大桥.jpg
catalog: true
tags:
    - Markdown
---

# Markdown基本要素
## 什么是 Markdown?

Markdown 是一种文本格式。你可以用它来控制文档的显示。使用 markdown，你可以创建粗体的文字，斜体的文字，添加图片，并且创建列表 等等。基本上来讲，Markdown 就是普通的文字加上 # 或者 * 等符号。

## 语法说明
### 标题
```markup
# 这是 <h1> 一级标题

## 这是 <h2> 二级标题

### 这是 <h3> 三级标题

#### 这是 <h4> 四级标题

##### 这是 <h5> 五级标题

###### 这是 <h6> 六级标题
```
如果你想要给你的标题添加 id 或者 class，请在标题最后添加 {#id .class1 .class2}。例如：

```
# 这个标题拥有 1 个 id {#my_id}

# 这个标题有 2 个 classes {.class1 .class2}
```
这是一个 MPE 扩展的特性。

### 段落和换行符
段落由一个或更多的空行分隔。
段落内换行使用换行符 <br>，或 多个空格
```mark
第一行<br>
第二行<br>
...
```

### 强调

```markdown
*这会是 斜体 的文字*
_这会是 斜体 的文字_

**这会是 粗体 的文字**
__这会是 粗体 的文字__

_你也 **组合** 这些符号_

~~这个文字将会被横线删除~~
```
### 列表
#### 无序列表
```markdown
- Item 1
- Item 2
  - Item 2a
  - Item 2b
```
#### 有序列表
```markdown
1. Item 1
1. Item 2
1. Item 3
   1. Item 3a
   1. Item 3b
```
#### 任务列表
任务列表是将项目标记为 [  ] 或 [ x ]（未完成或已完成）的列表。
```markdown
- [ ] a task list item
  - [x] list syntax required
  - [ ] normal **formatting**, @mentions, #1234 refs
- [ ] incomplete
- [x] completed
```
效果为
- [ ] a task list item
  - [x] list syntax required
  - [ ] normal **formatting**, @mentions, #1234 refs
- [ ] incomplete
- [x] completed
### 添加图片
```markdown
![GitHub Logo](/images/logo.png)
Format: ![Alt Text](url)
```
### 图像
Markdown Preview Enhanced 内部支持 flow charts, sequence diagrams, mermaid, PlantUML, WaveDrom, GraphViz，Vega & Vega-lite，Ditaa 图像渲染。 你也可以通过使用 Code Chunk 来渲染 TikZ, Python Matplotlib, Plotly 等图像。
### Mermaid
Markdown Preview Enhanced 使用 mermaid 来渲染流程图和时序图。
- ==mermaid== 代码块中的内容将会渲染 mermaid 图像。
- 查看 mermaid 文档 了解更多如果创建图形。
#### 横向流程图
![fig1](https://cloud.githubusercontent.com/assets/1908863/26809423/42afb410-4a2a-11e7-8a18-57e7c67caa9f.png)
```Mermaid
graph LR
A[Hard edge] -->|Label| B(Round edge)
B --> C{Decision}
C -->|One| D[Result one]
C -->|Two| E[Result two]
```
三个 **mermaid** 主题是支持的，并且你可以在 [插件设置](https://shd101wyy.github.io/markdown-preview-enhanced/#/zh-cn/usages?id=package-settings) 中设置主题：
![fig2](https://cloud.githubusercontent.com/assets/1908863/26810274/555562d0-4a30-11e7-91ca-98742d6afbd5.png)
- mermaid.css
- mermaid.dark.css
- mermaid.forest.css
#### 纵向流程图
```Mermaid
graph LR
A[Hard edge] -->|Label| B(Round edge)
B --> C{Decision}
C -->|One| D[Result one]
C -->|Two| E[Result two]
```



### 链接
```markdown
https://github.com - 自动生成！
[GitHub](https://github.com)
```
### 引用

```markdown
正如 Kanye West 所说：
> We're living the future so
> the present is our past.
```
### 分割线

```markdown
如下，三个或者更多的
---
连字符
***
星号
---
下划线
```
### 行内代码
```markdown
我觉得你应该在这里使用
`<addr>` 才对。
```
### 代码块
```markdown
你可以在你的代码上面和下面添加 ``` 来表示代码块。
```

### 语法高亮
你可以给你的代码块添加任何一种语言的语法高亮
例如，给 ruby 代码添加语法高亮：

```
```ruby
require 'redcarpet'
markdown = Redcarpet.new("Hello World!")
puts markdown.to_html
```
```
会得到下面的效果：

```ruby
require 'redcarpet'
markdown = Redcarpet.new("Hello World!")
puts markdown.to_html
```
### 代码块 class（MPE 扩展的特性）
你可以给你的代码块设置 class。

例如，添加 class1 class2 到一个 代码块：

```
```javascript {.line-numbers}
function add(x, y) {
  return x + y
}
```
```
#### 代码行数
如果你想要你的代码块显示代码行数，只要添加 line-numbers class 就可以了。

例如：

```
```javascript {.line-numbers}
function add(x, y) {
  return x + y
}
```
```
将会得到下面的显示效果：
```javascript {.line-numbers}
function add(x, y) {
  return x + y
}
```

#### 高亮代码行数
你可以通过添加 highlight 属性的方式来高亮代码行数：

```markdown
```javascript {highlight=10}
```

```javascript {highlight=10-20}
```

```javascript {highlight=[1-10,15,20-22]}
```
```
### 任务列表
```markdown
- [x] @mentions, #refs, [links](), **formatting**, and <del>tags</del> supported
- [x] list syntax required (any unordered or ordered list supported)
- [x] this is a complete item
- [ ] this is an incomplete item
```
### 表格
表格整体居中：
```markdown
<style>
table
{
    margin: auto;
}
</style>
```


```markdown
| First Header                | Second Header                |
| --------------------------- | ---------------------------- |
| Content from cell 1         | Content from cell 2          |
| Content in the first column | Content in the second column |
```
### 扩展的语法
#### 表格
需要在插件设置中打开 enableExtendedTableSyntax 选项来使其工作。

```markdown
表格中使用
>合并行
^合并列
```

#### Emoji & Font-Awesome
只适用于 markdown-it parser 而不适用于 pandoc parser。
缺省下是启用的。你可以在插件设置里禁用此功能。

```markdown
:smile:
:fa-car:
```
#### 上标
```markdown
30^th^
```
####下标
```markdown
H~2~O
```
#### 脚注
```markdown
Content [^1]

[^1]: Hi! This is a footnote
```
#### 缩略
```markdown
*[HTML]: Hyper Text Markup Language
*[W3C]: World Wide Web Consortium
The HTML specification
is maintained by the W3C.
```
#### 标记
```markdown
==marked==
```




<font face="fangsong">我是仿宋</font>
<kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>Del</kbd>
`<font f>函数`

