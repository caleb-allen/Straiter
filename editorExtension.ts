import { syntaxTree } from '@codemirror/language';
import { RangeSetBuilder } from '@codemirror/state';
import {
  Decoration,
  DecorationSet,
  EditorView,
  PluginSpec,
  PluginValue,
  ViewPlugin,
  ViewUpdate,
  WidgetType,
} from '@codemirror/view';

// const PREFIX_REPLACEMENT = '👉';
const PREFIX_REPLACEMENT = '(…)' // '\u2026';
class PrefixWidget extends WidgetType {
  toDOM(): HTMLElement {
    const div = document.createElement('span');
    const link = document.createElement('a');
    link.className = 'cm-underline';
    link.href = '#';
    link.innerText = PREFIX_REPLACEMENT;
    div.appendChild(link);

    return div;
  }
}

// regexr.com/8is58
const REGEX_INLINE_LINKS = /\[\[\d{4}-\d{2}-\d{2}\b\s\d{4}\s[^|]*\]\]/;

// https://regexr.com/8ie10
const REGEX_DATETIME_PREFIX = /\d{4}-\d{2}-\d{2}\b\s\d{4}(?:\s*)/;

class PrefixClippingPlugin implements PluginValue {
  decorations: DecorationSet;

  constructor(view: EditorView) {
    this.decorations = this.buildDecorations(view);
  }

  update(update: ViewUpdate) {
    if (update.docChanged || update.viewportChanged) {
      this.decorations = this.buildDecorations(update.view);
    }
  }

  destroy() {}

  buildDecorations(view: EditorView): DecorationSet {
    const builder = new RangeSetBuilder<Decoration>();

    for (let { from, to } of view.visibleRanges) {
      syntaxTree(view.state).iterate({
        from,
        to,
        enter(node) {
          const text = view.state.doc.sliceString(node.from, node.to);

        
          // if (node.type.name.contains('HyperMD-list-line-text')) {
            const lineText = view.state.doc.sliceString(node.from, node.to);
            
            // const match = lineText.match(/\[\[\d{4}-\d{2}-\d{2}\b\s\d{4}\s[^|]*\]\]/);
            const match = lineText.match(REGEX_DATETIME_PREFIX);
            // console.log(node)
            // console.log("Looking at node")
            // console.log(match);
            // console.log(lineText);

            if (match) {
              console.log("Got a match!", {from: from, to: to, text: lineText}, match);
              // Add your decoration logic here based on the match
              // For example, to replace the matched text with a widget:
              builder.add(
                node.from + match.index,
                node.from + match.index + match[0].length,
                Decoration.replace({
                  widget: new PrefixWidget(), // Or a different widget based on your needs
                })
              );
            }
          // }

          // if (node.type.name.startsWith('list')) {
          //   // Position of the '-' or the '*'.
          //   const listCharFrom = node.from - 2;

          //   builder.add(
          //     listCharFrom,
          //     listCharFrom + 1,
          //     Decoration.replace({
          //       widget: new PrefixWidget(),
          //     })
          //   );
          // }
        },
      });
    }

    return builder.finish();
  }
}

const pluginSpec: PluginSpec<PrefixClippingPlugin> = {
  decorations: (value: PrefixClippingPlugin) => value.decorations,
};

export const prefixClippingPlugin = ViewPlugin.fromClass(
  PrefixClippingPlugin,
  pluginSpec
);