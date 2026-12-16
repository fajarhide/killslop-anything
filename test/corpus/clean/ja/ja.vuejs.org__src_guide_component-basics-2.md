そして親でこのイベントを購読すると、 `$event` を用いて排出されたイベントの値にアクセスすることができます:

```html
<blog-post ... @enlarge-text="postFontSize += $event"></blog-post>
```

または、イベントハンドラがメソッドの場合:

```html
<blog-post ... @enlarge-text="onEnlargeText"></blog-post>
```

値はそのメソッドの第一引数として渡されます:

```js
methods: {
  onEnlargeText(enlargeAmount) {
    this.postFontSize += enlargeAmount
  }
}
```

### コンポーネントで `v-model` を使う

カスタムイベントは `v-model` で動作するカスタム入力を作成することもできます。このことを覚えておいてください:

```html
<input v-model="searchText" />
```

これは以下と同じことです:

```html
<input :value="searchText" @input="searchText = $event.target.value" />
```

コンポーネントで使用する場合、 `v-model` は代わりにこれを行います:

```html
<custom-input
  :model-value="searchText"
  @update:model-value="searchText = $event"
></custom-input>
```

::: warning
ここでは in-DOM テンプレートを使用しているため、 `model-value` をケバブケースで表記していることに注意してください。ケバブケースの属性とキャメルケースの属性に関しては[DOM テンプレートの構文解析の注意点](#dom-テンプレートパース時の注意)の章で詳しく解説されています。
:::

これが実際に機能するためには、テンプレート内の `<input>` は以下でなければなりません:

- `value` 属性を `modelValue` プロパティにバインドする
- `input` では、 `update:modelValue` イベントを新しい値と共に発行する

以下のようになります:

```js
app.component('custom-input', {
  props: ['modelValue'],
  emits: ['update:modelValue'],
  template: `
    <input
      :value="modelValue"
      @input="$emit('update:modelValue', $event.target.value)"
    >
  `
})
```

これで `v-model` はこのコンポーネントで完璧に動作します:

```html
<custom-input v-model="searchText"></custom-input>
```

このコンポーネント内で `v-model` を実装するもう 1 つの方法は `computed` プロパティの機能を使ってゲッターとセッターを定義することです。 `get` メソッドは `modelValue` プロパティを返して、 `set` メソッドは対応するイベントを発行する必要があります。

```js
app.component('custom-input', {
  props: ['modelValue'],
  emits: ['update:modelValue'],
  template: `
    <input v-model="value">
  `,
  computed: {
    value: {
      get() {
        return this.modelValue
      },
      set(value) {
        this.$emit('update:modelValue', value)
      }
    }
  }
})
```

とりあえずカスタムコンポーネントイベントについてはこれで以上ですが、このページを読み終えて十分に理解できたら、後から戻ってきて[カスタムイベント](component-custom-events.md)の完全なガイドを読むことをおすすめします。

## スロットによるコンテンツ配信

HTML 要素のように、コンポーネントに要素を渡すことができると便利なことがよくあります。例えば以下の通り:

```html
<alert-box>
  Something bad happened.
</alert-box>
```

これは以下のようにレンダリングされるでしょう。:

<common-codepen-snippet title="Component basics: slots" slug="jOPeaob" :preview="false" />

これは、 Vue のカスタム `<slot>` 要素で達成できます:

```js
app.component('alert-box', {
  template: `
    <div class="demo-alert-box">
      <strong>Error!</strong>
      <slot></slot>
    </div>
  `
})
```

上で見た通り、コンテンツを配置したいところにプレースホルダとして `<slot>` を使います。それだけです。終わりです！

とりあえずスロットについてはこれで以上ですが、このページを読み終えて十分に理解できたら、後から戻ってきて[スロット](component-slots.md)の完全なガイドを読むことをおすすめします。

## 動的なコンポーネント

タブ付きのインターフェースのように、コンポーネント間を動的に切り替えると便利なことがあります:

<common-codepen-snippet title="Component basics: dynamic components" slug="oNXaoKy" :preview="false" />

上記は Vue の `<component>` 要素に特別な `is` 属性を持たせることで実現しています:

```html
<!-- コンポーネントは currentTabComponent に変更があったときに変更されます -->
<component :is="currentTabComponent"></component>
```

上記の例では、 `currentTabComponent` は以下のいずれかを含むことができます:

- 登録されたコンポーネントの名前、または
- コンポーネントのオプションオブジェクト

完全なコードを試すには [この例](https://codepen.io/team/Vue/pen/oNXaoKy)、登録された名前ではなくコンポーネントのオプションオブジェクトをバインドしている例は[こちらのバージョン](https://codepen.io/team/Vue/pen/oNXapXM)を参照してください。

また、 `is` 属性を使って通常の HTML 要素を作ることもできます。

とりあえず動的なコンポーネントについてはこれで以上ですが、このページを読み終えて十分に理解できたら、後から戻ってきて[動的 & 非同期コンポーネント](./component-dynamic-async.html)の完全なガイドを読むことをおすすめします。

## DOM テンプレートパース時の注意

Vue のテンプレートを DOM に直接書いている場合、Vue は DOM からテンプレート文字列を取得する必要があります。これはブラウザのネイティブな HTML 解析の動作に起因するいくつかの注意点につながります。

:::tip
以下の制限は、DOM で直接テンプレートを書いている場合にのみ適用されることに注意してください。次のソースから文字列テンプレートを使っている場合には適用されません:

- 文字列テンプレート（例: `template: '...'`）
- [単一ファイルコンポーネント（`.vue`）](single-file-component.html)
- `<script type="text/x-template">`
:::

### 要素の配置制限

`<ul>`、`<ol>`、`<table>`、`<select>` のようないくつかの HTML 要素にはその内側でどの要素が現れるかに制限があり、`<li>`、`<tr>`、`<option>` のようないくつかの属性は他の特定の要素の中にしか現れません。

このような制限を持つ属性を含むコンポーネントを使用すると問題が発生することがあります。例えば:

```html
<table>
  <blog-post-row></blog-post-row>
</table>
```

このカスタムコンポーネント `<blog-post-row>` は無効なコンテンツとして巻き取られ、最終的にレンダリングされた出力でエラーが発生します。回避策として特別な [`is` 属性](/api/special-attributes.html#is) を使うことができます:

```html
<table>
  <tr is="vue:blog-post-row"></tr>
</table>
```

:::tip
ネイティブの HTML 要素で使われるとき、Vue コンポーネントとして解釈されるためには `is` の値の前に `vue:` を付ける必要があります。これはネイティブの [カスタマイズされた組み込み要素](https://html.spec.whatwg.org/multipage/custom-elements.html#custom-elements-customized-builtin-example) との混同を避けるために必要です。
:::

### 大文字小文字の違いを無視

HTML の属性名は大文字小文字を区別しないので、ブラウザは全ての大文字を小文字として解釈します。つまり、DOM 内テンプレートを使用している場合、キャメルケースのプロパティ名やイベントハンドラのパラメータはそれと同等のケバブケース（ハイフンで区切られた記法）を使用する必要があります:

```js
// JavaScript ではキャメルケース

app.component('blog-post', {
  props: ['postTitle'],
  template: `
    <h3>{{ postTitle }}</h3>
  `
})
```

```html
<!-- HTML ではケバブケース -->

<blog-post post-title="hello!"></blog-post>
```

とりあえず DOM テンプレートパース時の警告についてはこれで以上です。そして実は、Vue の _本質_ の最後となります。おめでとうございます！まだまだ学ぶべきことはありますが、まずは一休みして自分で Vue を実際に使って楽しいものを作ってみることをおすすめします。

理解したばかりの知識に慣れてきたら、サイドバーのコンポーネントの詳細セクションの他のページと同様に、[動的 & 非同期コンポーネント](component-dynamic-async.html)の完全なガイドを読むために戻ってくることをおすすめします。
