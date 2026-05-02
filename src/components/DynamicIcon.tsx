import * as Icons from 'lucide-react';

export const DynamicIcon = ({ name, ...props }: any) => {
  const IconComponent = (Icons as any)[name] || Icons.Circle;
  return <IconComponent {...props} />;
};
