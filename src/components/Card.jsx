export function Card({ as: Component = 'section', className = '', style, children, ...rest }) {
  return (
    <Component className={`card ${className}`.trim()} style={style} {...rest}>
      {children}
    </Component>
  );
}
