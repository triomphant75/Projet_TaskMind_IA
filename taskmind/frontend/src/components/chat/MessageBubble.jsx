/**
 * Bulle de message dans le chat
 * Affiche les messages utilisateur et IA avec un style différent
 */

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { User, Bot } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

/**
 * Composant MessageBubble
 * @param {Object} props
 * @param {string} props.role - Rôle de l'émetteur ('user' ou 'assistant')
 * @param {string} props.content - Contenu du message
 * @param {string} props.timestamp - Horodatage du message
 */
const MessageBubble = ({ role, content, timestamp }) => {
  const isUser = role === 'user';

  // Formater l'heure
  const formattedTime = timestamp
    ? format(new Date(timestamp), 'HH:mm', { locale: fr })
    : '';

  return (
    <div
      className={`flex items-start gap-3 animate-fadeIn ${
        isUser ? 'flex-row-reverse' : ''
      }`}
    >
      {/* Avatar */}
      <div
        className={`
          flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center
          ${isUser ? 'bg-primary' : 'bg-accent'}
        `}
      >
        {isUser ? (
          <User className="w-4 h-4 text-white" />
        ) : (
          <Bot className="w-4 h-4 text-white" />
        )}
      </div>

      {/* Bulle de message */}
      <div
        className={`
          max-w-[75%] px-4 py-3 shadow-sm
          ${isUser
            ? 'bg-primary text-white rounded-[20px_20px_4px_20px]'
            : 'bg-white text-gray-800 rounded-[20px_20px_20px_4px] border border-gray-100'
          }
        `}
      >
        {/* Contenu du message */}
        {isUser ? (
          <p className="text-sm whitespace-pre-wrap">{content}</p>
        ) : (
          <div className="markdown-content">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                // Personnalisation des composants Markdown
                p: ({ children }) => (
                  <p className="mb-2 last:mb-0">{children}</p>
                ),
                ul: ({ children }) => (
                  <ul className="list-disc list-inside mb-2 space-y-1">{children}</ul>
                ),
                ol: ({ children }) => (
                  <ol className="list-decimal list-inside mb-2 space-y-1">{children}</ol>
                ),
                li: ({ children }) => (
                  <li className="text-sm">{children}</li>
                ),
                code: ({ inline, children }) =>
                  inline ? (
                    <code className="bg-gray-100 px-1 py-0.5 rounded text-sm font-mono text-primary">
                      {children}
                    </code>
                  ) : (
                    <code className="block bg-gray-100 p-2 rounded text-sm font-mono overflow-x-auto">
                      {children}
                    </code>
                  ),
                pre: ({ children }) => (
                  <pre className="bg-gray-100 p-3 rounded-lg overflow-x-auto mb-2 text-sm">
                    {children}
                  </pre>
                ),
                h1: ({ children }) => (
                  <h1 className="text-lg font-bold mt-4 mb-2">{children}</h1>
                ),
                h2: ({ children }) => (
                  <h2 className="text-base font-semibold mt-3 mb-2">{children}</h2>
                ),
                h3: ({ children }) => (
                  <h3 className="text-sm font-semibold mt-2 mb-1">{children}</h3>
                ),
                blockquote: ({ children }) => (
                  <blockquote className="border-l-4 border-accent pl-4 italic my-2 text-gray-600">
                    {children}
                  </blockquote>
                ),
                table: ({ children }) => (
                  <div className="overflow-x-auto my-2">
                    <table className="min-w-full border-collapse border border-gray-200">
                      {children}
                    </table>
                  </div>
                ),
                th: ({ children }) => (
                  <th className="border border-gray-200 px-3 py-1.5 bg-gray-50 text-left text-sm font-medium">
                    {children}
                  </th>
                ),
                td: ({ children }) => (
                  <td className="border border-gray-200 px-3 py-1.5 text-sm">
                    {children}
                  </td>
                ),
              }}
            >
              {content}
            </ReactMarkdown>
          </div>
        )}

        {/* Horodatage */}
        {formattedTime && (
          <p
            className={`
              text-xs mt-2
              ${isUser ? 'text-white/60' : 'text-gray-400'}
            `}
          >
            {formattedTime}
          </p>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;
